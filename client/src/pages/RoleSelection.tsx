import { useAuth } from "@/hooks/use-auth";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import { useTranslation } from "@/lib/i18n";
import { motion } from "framer-motion";
import { Building2, Truck, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { useEffect } from "react";

export default function RoleSelection() {
  const { user } = useAuth();
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();
  const { t } = useTranslation();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // If settings exist and role is set, redirect to dashboard
    if (settings?.role) {
      setLocation("/dashboard");
    }
  }, [settings, setLocation]);

  const handleRoleSelect = async (role: 'company' | 'driver') => {
    try {
      await updateSettings.mutateAsync({ role });
      setLocation("/dashboard");
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full text-center"
        >
          <h1 className="text-4xl font-display font-bold mb-4">{t('roleSelect')}</h1>
          <p className="text-muted-foreground mb-12 text-lg">Select how you want to use LOADLINK today.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button 
              onClick={() => handleRoleSelect('company')}
              disabled={updateSettings.isPending}
              className="bg-card border-2 border-border p-8 rounded-3xl hover:border-primary hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 group text-left relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                <Building2 size={120} />
              </div>
              <div className="w-16 h-16 bg-secondary text-secondary-foreground rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <Building2 size={32} />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors">{t('company')}</h2>
              <p className="text-muted-foreground">Post loads, track shipments, and find verified trucks.</p>
            </button>

            <button 
              onClick={() => handleRoleSelect('driver')}
              disabled={updateSettings.isPending}
              className="bg-card border-2 border-border p-8 rounded-3xl hover:border-primary hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 group text-left relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                <Truck size={120} />
              </div>
              <div className="w-16 h-16 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-primary/30">
                <Truck size={32} />
              </div>
              <h2 className="text-2xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors">{t('driver')}</h2>
              <p className="text-muted-foreground">Find nearby loads, manage earnings, and drive.</p>
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
