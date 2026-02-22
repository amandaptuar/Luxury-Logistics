import { useAuth } from "@/hooks/use-auth";
import { useSettings } from "@/hooks/use-settings";
import { useLoads, useCreateLoad, useUpdateLoad } from "@/hooks/use-loads";
import { useTranslation } from "@/lib/i18n";
import { Navbar } from "@/components/layout/Navbar";
import { Loader2, Plus, MapPin, Package, IndianRupee, Truck, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: settings, isLoading: isSettingsLoading } = useSettings();
  const [, setLocation] = useLocation();

  if (isSettingsLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!settings?.role) {
    setLocation("/role-selection");
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {settings.role === 'company' ? <CompanyDashboard /> : <DriverDashboard />}
      </main>
    </div>
  );
}

function CompanyDashboard() {
  const { t } = useTranslation();
  const { data: loads, isLoading } = useLoads('company');
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Company Dashboard</h1>
          <p className="text-muted-foreground">Manage your shipments and logistics.</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold shadow-lg shadow-primary/25 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus size={20} />
          {t('postLoad')}
        </button>
      </div>

      <AnimatePresence>
        {showForm && <PostLoadForm onClose={() => setShowForm(false)} />}
      </AnimatePresence>

      <div>
        <h2 className="text-xl font-bold mb-4">{t('activeLoads')}</h2>
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div>
        ) : loads?.length === 0 ? (
          <div className="bg-card border border-border border-dashed rounded-3xl p-12 text-center text-muted-foreground">
            <Package size={48} className="mx-auto mb-4 opacity-20" />
            <p>{t('noLoads')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loads?.map((load: any) => (
              <LoadCard key={load.id} load={load} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DriverDashboard() {
  const { t } = useTranslation();
  const { data: loads, isLoading } = useLoads('driver', 'pending'); // Show available loads

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Driver Dashboard</h1>
          <p className="text-muted-foreground">Find your next job and hit the road.</p>
        </div>
        <div className="flex items-center gap-3 bg-card p-2 rounded-2xl shadow-sm border border-border">
          <span className="font-semibold px-2 text-sm">Status:</span>
          <div className="bg-green-500/10 text-green-600 px-4 py-1.5 rounded-xl text-sm font-bold flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Available
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4">{t('nearbyTrucks')} Loads</h2>
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div>
        ) : loads?.length === 0 ? (
          <div className="bg-card border border-border border-dashed rounded-3xl p-12 text-center text-muted-foreground">
            <MapPin size={48} className="mx-auto mb-4 opacity-20" />
            <p>No loads available nearby right now.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loads?.map((load: any) => (
              <LoadCard key={load.id} load={load} isDriver />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function LoadCard({ load, isDriver = false }: { load: any, isDriver?: boolean }) {
  const { t } = useTranslation();
  const updateLoad = useUpdateLoad();

  const handleAccept = () => {
    updateLoad.mutate({ id: load.id, updates: { status: 'accepted' } });
  };

  const statusColors: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-600",
    accepted: "bg-blue-500/10 text-blue-600",
    in_transit: "bg-purple-500/10 text-purple-600",
    delivered: "bg-green-500/10 text-green-600"
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-primary/50 transition-all duration-300 flex flex-col group">
      <div className="flex justify-between items-start mb-4">
        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${statusColors[load.status] || "bg-secondary/10"}`}>
          {load.status.replace('_', ' ')}
        </span>
        <span className="font-display font-bold text-xl flex items-center text-foreground">
          <IndianRupee size={16} /> {load.price.toLocaleString('en-IN')}
        </span>
      </div>

      <div className="space-y-4 mb-6 flex-1">
        <div className="flex gap-3">
          <div className="flex flex-col items-center mt-1">
            <div className="w-3 h-3 rounded-full border-2 border-primary" />
            <div className="w-px h-8 bg-border" />
            <div className="w-3 h-3 rounded-full bg-secondary" />
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Pickup</p>
              <p className="font-medium text-foreground leading-tight">{load.pickupAddress}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Drop</p>
              <p className="font-medium text-foreground leading-tight">{load.dropAddress}</p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-2 pt-4 border-t border-border/50">
          <div className="bg-secondary/5 rounded-lg p-2">
            <span className="text-xs text-muted-foreground block mb-1">Weight</span>
            <span className="font-semibold text-sm">{load.weight} Tons</span>
          </div>
          <div className="bg-secondary/5 rounded-lg p-2">
            <span className="text-xs text-muted-foreground block mb-1">Material</span>
            <span className="font-semibold text-sm">{load.material || 'General'}</span>
          </div>
        </div>
      </div>

      {isDriver && load.status === 'pending' ? (
        <button 
          onClick={handleAccept}
          disabled={updateLoad.isPending}
          className="w-full py-3 bg-secondary text-secondary-foreground rounded-xl font-bold hover:bg-primary hover:text-primary-foreground transition-colors mt-auto"
        >
          {updateLoad.isPending ? 'Accepting...' : t('accept')}
        </button>
      ) : (
        <Link href={`/load/${load.id}`}>
          <a className="w-full py-3 flex justify-between items-center bg-secondary/5 text-foreground px-4 rounded-xl font-bold hover:bg-secondary/10 transition-colors mt-auto group-hover:bg-primary group-hover:text-primary-foreground">
            View Details <ChevronRight size={18} />
          </a>
        </Link>
      )}
    </div>
  );
}

function PostLoadForm({ onClose }: { onClose: () => void }) {
  const createLoad = useCreateLoad();
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createLoad.mutate({
      companyId: 1, // Mocked until auth hooks provide entity ID
      pickupAddress: formData.get('pickup') as string,
      dropAddress: formData.get('drop') as string,
      weight: formData.get('weight') as string,
      material: formData.get('material') as string,
      price: Number(formData.get('price')),
      pickupLat: 28.7041, // Mock India coords
      pickupLng: 77.1025,
      dropLat: 19.0760,
      dropLng: 72.8777,
    }, {
      onSuccess: () => onClose()
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="mb-8"
    >
      <form onSubmit={handleSubmit} className="bg-card border-2 border-primary/20 rounded-3xl p-6 md:p-8 shadow-2xl shadow-primary/5">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-display font-bold">Post New Load</h3>
          <button type="button" onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold">Pickup Address</label>
            <input name="pickup" required className="w-full bg-background border-2 border-border p-3 rounded-xl focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all" placeholder="Enter full address" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Drop Address</label>
            <input name="drop" required className="w-full bg-background border-2 border-border p-3 rounded-xl focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all" placeholder="Enter destination" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Weight (Tons)</label>
            <input name="weight" type="number" required className="w-full bg-background border-2 border-border p-3 rounded-xl focus:border-primary focus:outline-none transition-all" placeholder="e.g. 5.5" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold">Material Type</label>
            <input name="material" className="w-full bg-background border-2 border-border p-3 rounded-xl focus:border-primary focus:outline-none transition-all" placeholder="e.g. Steel Pipes" />
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold">Offer Price (₹)</label>
            <input name="price" type="number" required className="w-full bg-background border-2 border-border p-3 rounded-xl focus:border-primary focus:outline-none text-xl font-bold text-primary" placeholder="₹ 15,000" />
          </div>
        </div>
        
        <div className="flex justify-end gap-4">
          <button type="button" onClick={onClose} className="px-6 py-3 rounded-xl font-bold text-muted-foreground hover:bg-secondary/5">Cancel</button>
          <button type="submit" disabled={createLoad.isPending} className="px-8 py-3 rounded-xl font-bold bg-primary text-primary-foreground hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20">
            {createLoad.isPending ? 'Posting...' : 'Confirm Post'}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
