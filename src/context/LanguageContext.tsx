import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  applySiteLanguageToDocument,
  detectInitialSiteLanguage,
  getDirection,
  persistSiteLanguage,
  toggleSiteLanguage,
  type SiteLanguage,
  type TextDirection,
} from '../lib/i18n';
import { installDomLanguageObserver } from '../lib/domLanguageEnforcer';

interface LanguageContextValue {
  lang: SiteLanguage;
  dir: TextDirection;
  isEn: boolean;
  isAr: boolean;
  setLang: (next: SiteLanguage) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'ar',
  dir: 'rtl',
  isEn: false,
  isAr: true,
  setLang: () => {},
  toggleLang: () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<SiteLanguage>(() => detectInitialSiteLanguage());

  useEffect(() => {
    applySiteLanguageToDocument(lang);
    const cleanup = installDomLanguageObserver(lang);
    return cleanup;
  }, [lang]);

  const setLang = useCallback((next: SiteLanguage) => {
    setLangState(next);
    persistSiteLanguage(next);
    applySiteLanguageToDocument(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((current) => {
      const next = toggleSiteLanguage(current);
      persistSiteLanguage(next);
      applySiteLanguageToDocument(next);
      return next;
    });
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      dir: getDirection(lang),
      isEn: lang === 'en',
      isAr: lang === 'ar',
      setLang,
      toggleLang,
    }),
    [lang, setLang, toggleLang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
