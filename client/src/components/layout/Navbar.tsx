import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "@/lib/i18n";
import { LogOut, Menu, User, Globe, Truck } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Navbar() {
  const { user, logout } = useAuth();
  const { t, language, setLanguage } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full glass border-b border-border/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground group-hover:scale-105 transition-transform duration-300 shadow-lg shadow-primary/20">
              <Truck size={24} strokeWidth={2.5} />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight">LOAD<span className="text-primary">LINK</span></span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <button 
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <Globe size={16} />
              {language === 'en' ? 'हिन्दी' : 'English'}
            </button>

            {user ? (
              <div className="flex items-center gap-6">
                <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
                  {t('dashboard')}
                </Link>
                <Link href="/wallet" className="text-sm font-medium hover:text-primary transition-colors">
                  {t('wallet')}
                </Link>
                <div className="h-8 w-px bg-border"></div>
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-bold">{user.firstName || 'User'}</span>
                    <span className="text-xs text-muted-foreground">{user.email}</span>
                  </div>
                  <button onClick={() => logout()} className="w-10 h-10 rounded-full bg-secondary/5 flex items-center justify-center hover:bg-destructive/10 hover:text-destructive transition-colors">
                    <LogOut size={18} />
                  </button>
                </div>
              </div>
            ) : (
              <a href="/api/login" className="px-6 py-2.5 rounded-full font-bold bg-secondary text-secondary-foreground hover:bg-secondary/90 hover:shadow-lg transition-all duration-300 active:scale-95">
                {t('login')}
              </a>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-foreground"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <Menu size={24} />
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border/50 bg-background/95 backdrop-blur-xl"
          >
            <div className="p-4 flex flex-col gap-4">
              <button 
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="flex items-center gap-2 p-3 rounded-xl bg-secondary/5 text-sm font-medium"
              >
                <Globe size={18} />
                Switch to {language === 'en' ? 'हिन्दी' : 'English'}
              </button>

              {user ? (
                <>
                  <Link href="/dashboard" className="p-3 rounded-xl hover:bg-secondary/5 font-medium" onClick={() => setIsMobileMenuOpen(false)}>
                    {t('dashboard')}
                  </Link>
                  <Link href="/wallet" className="p-3 rounded-xl hover:bg-secondary/5 font-medium" onClick={() => setIsMobileMenuOpen(false)}>
                    {t('wallet')}
                  </Link>
                  <button onClick={() => logout()} className="flex items-center gap-2 p-3 rounded-xl text-destructive hover:bg-destructive/10 font-medium text-left">
                    <LogOut size={18} /> Logout
                  </button>
                </>
              ) : (
                <a href="/api/login" className="w-full text-center px-6 py-3 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                  {t('login')}
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
