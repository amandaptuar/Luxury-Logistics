import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "@/lib/i18n";
import { motion } from "framer-motion";
import { Link, useLocation } from "wouter";
import { ArrowRight, ShieldCheck, Clock, MapPin } from "lucide-react";
import { useEffect } from "react";

export default function Landing() {
  const { user, isLoading } = useAuth();
  const { t } = useTranslation();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (user && !isLoading) {
      setLocation("/dashboard");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Left Side - Image & Branding */}
      <div className="w-full md:w-1/2 relative bg-secondary text-secondary-foreground p-8 md:p-16 flex flex-col justify-between overflow-hidden">
        {/* landing page hero luxury truck dark aesthetic */}
        <div className="absolute inset-0 z-0 opacity-40 mix-blend-overlay">
          <img 
            src="https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=1920&h=1080&fit=crop" 
            alt="Luxury Truck" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/80 to-transparent" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground">
              <span className="font-display font-bold text-2xl">L</span>
            </div>
            <span className="font-display font-bold text-2xl tracking-tight">LOAD<span className="text-primary">LINK</span></span>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-xl"
          >
            <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 leading-tight">
              Premium Logistics. <br />
              <span className="text-primary">Seamless Delivery.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-12 max-w-md">
              Connect your cargo with India's most reliable luxury trucking network. Real-time tracking, secure payments, and professional service.
            </p>
          </motion.div>
        </div>

        <div className="relative z-10 grid grid-cols-2 gap-6 mt-12">
          <div className="flex items-start gap-3">
            <ShieldCheck className="text-primary w-6 h-6 shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Secure Network</h4>
              <p className="text-xs text-muted-foreground">Verified drivers & carriers</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="text-primary w-6 h-6 shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Live GPS</h4>
              <p className="text-xs text-muted-foreground">Real-time tracking 24/7</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Auth CTA */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 md:p-16 bg-background">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-md w-full"
        >
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-display font-bold mb-3">{t('welcome')} LOADLINK</h2>
            <p className="text-muted-foreground">{t('tagline')}</p>
          </div>

          <div className="bg-card border-2 border-border/50 rounded-3xl p-8 shadow-2xl shadow-primary/5">
            <a 
              href="/api/login" 
              className="w-full flex items-center justify-between px-6 py-4 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/90 hover:scale-[1.02] active:scale-95 transition-all duration-300 font-bold group shadow-lg shadow-black/10"
            >
              <span className="text-lg">{t('login')}</span>
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                <ArrowRight size={18} />
              </div>
            </a>
            
            <div className="mt-8 text-center">
              <p className="text-sm text-muted-foreground">
                By continuing, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
