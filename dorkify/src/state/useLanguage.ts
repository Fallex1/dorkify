import { useCallback, useEffect, useSyncExternalStore } from 'react';

export type Language = 'id' | 'en';

const STORAGE_KEY = 'dorkify-language';

const read = (): Language => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'id' || saved === 'en') return saved;
  } catch {
    /* storage blocked */
  }
  return document.documentElement.lang === 'en' ? 'en' : 'id';
};

let language: Language = read();
const listeners = new Set<() => void>();

const set = (next: Language) => {
  if (next === language) return;
  language = next;
  document.documentElement.lang = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* storage blocked: the choice lasts for this visit */
  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useLanguage = () => {
  const lang = useSyncExternalStore(subscribe, () => language);
  const setLang = useCallback((next: Language) => set(next), []);
  const toggle = useCallback(() => set(language === 'id' ? 'en' : 'id'), []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return { lang, setLang, toggle };
};
