import { create } from "zustand";

type Language = "en" | "hi";

interface I18nStore {
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const useI18nStore = create<I18nStore>((set) => ({
  language: "en",
  setLanguage: (language) => set({ language }),
}));

const translations = {
  en: {
    welcome: "Welcome to",
    tagline: "The Premium Truck Logistics Network",
    login: "Log In / Sign Up",
    postLoad: "Post a Load",
    findLoads: "Find Loads",
    dashboard: "Dashboard",
    wallet: "Wallet",
    activeLoads: "Active Loads",
    nearbyTrucks: "Nearby Trucks",
    pickup: "Pickup Location",
    drop: "Drop Location",
    weight: "Weight (Tons)",
    material: "Material Type",
    price: "Offer Price (₹)",
    status: "Status",
    accept: "Accept Load",
    markInTransit: "Mark In-Transit",
    markDelivered: "Mark Delivered",
    payAdvance: "Pay Advance",
    balance: "Available Balance",
    transactions: "Recent Transactions",
    company: "Company",
    driver: "Driver",
    roleSelect: "Choose your role to continue",
    continue: "Continue",
    noLoads: "No active loads found.",
  },
  hi: {
    welcome: "स्वागत है",
    tagline: "प्रीमियम ट्रक लॉजिस्टिक्स नेटवर्क",
    login: "लॉग इन / साइन अप",
    postLoad: "लोड पोस्ट करें",
    findLoads: "लोड खोजें",
    dashboard: "डैशबोर्ड",
    wallet: "वॉलेट",
    activeLoads: "सक्रिय लोड",
    nearbyTrucks: "आसपास के ट्रक",
    pickup: "पिकअप स्थान",
    drop: "ड्रॉप स्थान",
    weight: "वजन (टन)",
    material: "सामग्री का प्रकार",
    price: "प्रस्ताव मूल्य (₹)",
    status: "स्थिति",
    accept: "लोड स्वीकार करें",
    markInTransit: "इन-ट्रांजिट मार्क करें",
    markDelivered: "डिलीवर मार्क करें",
    payAdvance: "एडवांस भुगतान करें",
    balance: "उपलब्ध शेष राशि",
    transactions: "हाल के लेनदेन",
    company: "कंपनी",
    driver: "ड्राइवर",
    roleSelect: "आगे बढ़ने के लिए अपनी भूमिका चुनें",
    continue: "आगे बढ़ें",
    noLoads: "कोई सक्रिय लोड नहीं मिला।",
  }
};

export function useTranslation() {
  const { language, setLanguage } = useI18nStore();
  
  const t = (key: keyof typeof translations.en) => {
    return translations[language][key] || translations.en[key];
  };

  return { t, language, setLanguage };
}
