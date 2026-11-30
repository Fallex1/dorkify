import { useCallback, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Builder } from './components/Builder';
import { Recipes } from './components/Recipes';
import { Reference } from './components/Reference';
import { Footer } from './components/Footer';
import { Legal } from './components/Legal';
import { useQueryState } from './state/useQueryState';
import { useTheme } from './state/useTheme';
import { useRoute } from './state/useRoute';
import { focusElementId } from './engine/presets';
import type { PresetDef } from './types/schema';
import { useLanguage } from './state/useLanguage';

export default function App() {
  const route = useRoute();
  const { theme, toggle } = useTheme();
  const query = useQueryState();
  const { lang } = useLanguage();

  const title = useMemo(() => {
    if (lang === 'id') {
      if (route === 'privacy') return 'Privasi — Dorkify';
      if (route === 'terms') return 'Terma — Dorkify';
      return 'Dorkify — Pembangun kueri Google untuk riset dan audit';
    }
    if (route === 'privacy') return 'Privacy — Dorkify';
    if (route === 'terms') return 'Terms — Dorkify';
    return 'Dorkify — Google dork builder for research and audits';
  }, [route, lang]);

  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    if (route !== 'home') {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    const hash = window.location.hash;
    if (hash && !hash.startsWith('#/')) {
      const target = document.getElementById(hash.slice(1));
      if (target) requestAnimationFrame(() => target.scrollIntoView());
    }
  }, [route]);

  const useRecipe = useCallback(
    (preset: PresetDef) => {
      query.usePreset(preset);
      const target = focusElementId(preset, {});
      window.setTimeout(() => {
        const builder = document.getElementById('builder');
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        builder?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        if (target) document.getElementById(target)?.focus({ preventScroll: true });
      }, 60);
    },
    [query]
  );

  return (
    <>
      <Header theme={theme} onToggleTheme={toggle} />
      <main id="main">
        {route === 'home' ? (
          <>
            <Hero lang={lang} />
            <Builder query={query} />
            <Recipes onUse={useRecipe} activePresetId={query.state.activePresetId} />
            <Reference />
          </>
        ) : (
          <div className="wrap">
            <Legal kind={route} lang={lang} />
          </div>
        )}
      </main>
      <Footer compact={route !== 'home'} />
    </>
  );
}