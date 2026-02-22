import { useRoute } from "wouter";
import { useLoad, useUpdateLoad } from "@/hooks/use-loads";
import { useSettings } from "@/hooks/use-settings";
import { Navbar } from "@/components/layout/Navbar";
import Map from "@/components/Map";
import { Loader2, ArrowLeft, CheckCircle2, Navigation, HandCoins } from "lucide-react";
import { Link } from "wouter";

export default function LoadView() {
  const [, params] = useRoute("/load/:id");
  const { data: load, isLoading } = useLoad(Number(params?.id));
  const { data: settings } = useSettings();
  const updateLoad = useUpdateLoad();

  if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!load) return <div className="p-8 text-center">Load not found</div>;

  const isCompany = settings?.role === 'company';
  const isDriver = settings?.role === 'driver';

  const handleStatusChange = (status: string) => {
    updateLoad.mutate({ id: load.id, updates: { status } });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground font-medium mb-6 transition-colors">
          <ArrowLeft size={20} /> Back to Dashboard
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Details */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-card border border-border p-6 rounded-3xl shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-display font-bold">Load #{load.id}</h1>
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-secondary/10">
                  {load.status.replace('_', ' ')}
                </span>
              </div>
              
              <div className="space-y-6">
                <div>
                  <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold mb-1">Pickup</p>
                  <p className="font-medium text-lg">{load.pickupAddress}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold mb-1">Dropoff</p>
                  <p className="font-medium text-lg">{load.dropAddress}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                  <div>
                    <p className="text-sm text-muted-foreground">Weight</p>
                    <p className="font-bold text-xl">{load.weight} T</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Price</p>
                    <p className="font-bold text-xl text-primary">₹{load.price.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions Panel */}
            <div className="bg-secondary text-secondary-foreground p-6 rounded-3xl shadow-lg">
              <h3 className="font-bold mb-4">Actions</h3>
              <div className="space-y-3">
                {isDriver && load.status === 'accepted' && (
                  <button onClick={() => handleStatusChange('in_transit')} className="w-full py-4 rounded-xl font-bold bg-primary text-primary-foreground flex items-center justify-center gap-2 hover:scale-105 transition-transform">
                    <Navigation size={20} /> Start Journey
                  </button>
                )}
                
                {isDriver && load.status === 'in_transit' && (
                  <button onClick={() => handleStatusChange('delivered')} className="w-full py-4 rounded-xl font-bold bg-green-500 text-white flex items-center justify-center gap-2 hover:scale-105 transition-transform">
                    <CheckCircle2 size={20} /> Mark Delivered
                  </button>
                )}

                {isCompany && load.status === 'accepted' && (
                  <button className="w-full py-4 rounded-xl font-bold bg-white text-black flex items-center justify-center gap-2 hover:bg-white/90 transition-colors">
                    <HandCoins size={20} /> Pay Advance (₹{(load.price * 0.3).toLocaleString()})
                  </button>
                )}
                
                {isCompany && load.status === 'delivered' && (
                  <button className="w-full py-4 rounded-xl font-bold bg-green-500 text-white flex items-center justify-center gap-2 hover:bg-green-400 transition-colors">
                    <CheckCircle2 size={20} /> Settle Payment
                  </button>
                )}

                {(!isCompany && !isDriver) || load.status === 'pending' && (
                  <p className="text-sm opacity-70 text-center">Waiting for driver to accept...</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Map */}
          <div className="lg:col-span-2 bg-card border border-border p-4 rounded-3xl shadow-sm h-[600px]">
            <Map 
              pickup={[load.pickupLat || 28.7041, load.pickupLng || 77.1025]} 
              drop={[load.dropLat || 19.0760, load.dropLng || 72.8777]}
              current={load.status === 'in_transit' ? [23.0, 75.0] : undefined} // Mocking current mid-way location
              height="100%"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
