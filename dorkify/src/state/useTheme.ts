import { useCallback, useEffect, useState } from 'react';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'dorkify-theme';

const current = (): Theme =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>(current);

  const apply = useCallback((next: Theme) => {
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
    setTheme(next);
  }, []);

  const toggle = useCallback(() => {
    apply(theme === 'dark' ? 'light' : 'dark');
  }, [apply, theme]);

  useEffect(() => {
    if (!document.documentElement.dataset.theme) apply(theme);
  }, [apply, theme]);

  return { theme, toggle };
};
