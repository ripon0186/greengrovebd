import { createContext, useContext, useEffect, useState } from 'react';
import { translations } from '../i18n/translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('ggbd_lang') || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
    try {
      localStorage.setItem('ggbd_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const toggleLanguage = () => setLang((prev) => (prev === 'en' ? 'bn' : 'en'));
  const t = translations[lang] || translations.en;

  const pick = (obj, fieldBase) => {
    if (!obj) return '';
    return lang === 'bn' ? obj[`${fieldBase}_bn`] || obj[`${fieldBase}_en`] : obj[`${fieldBase}_en`];
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t, pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
