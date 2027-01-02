import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import { AboutExpertiseSection } from './components/AboutExpertiseSection';
import { AiSpotlightAndContactSection } from './components/AiSpotlightAndContactSection';
import { EngineeringArsenalSection } from './components/EngineeringArsenalSection';
import { HeroStudioSection } from './components/HeroStudioSection';
import { ShowcaseProjectsSection } from './components/ShowcaseProjectsSection';
import { StudioNavbar } from './components/StudioNavbar';
import { Language } from './data/profileData';
import { spatialStore } from './lib/spatialStore';
import { StudioSceneCanvas } from './three/StudioSceneCanvas';

export function App() {
  const [lang, setLang] = useState<Language>('vi');
  const [activeProjectIndex, setActiveProjectIndex] = useState<number>(0);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    spatialStore.reducedMotion = prefersReduced;

    // Monotonic Hero sphere visibility — reaches 0 smoothly well before #about enters the upper half
    const updateHeroFade = () => {
      const vh = window.innerHeight || 1;
      const fadeDistance = Math.max(200, vh * 0.42);
      const raw = Math.max(0, Math.min(1, 1 - window.scrollY / fadeDistance));
      const eased = raw * raw * (3 - 2 * raw);
      spatialStore.setHeroVisibility(eased);
    };

    updateHeroFade();
    window.addEventListener('resize', updateHeroFade, { passive: true });

    let lenis: Lenis | null = null;
    let rafId = 0;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.1,
        smoothWheel: true,
      });

      lenis.on('scroll', updateHeroFade);

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    } else {
      window.addEventListener('scroll', updateHeroFade, { passive: true });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      lenis?.destroy();
      window.removeEventListener('scroll', updateHeroFade);
      window.removeEventListener('resize', updateHeroFade);
    };
  }, []);

  return (
    <div className="relative min-h-screen text-[#1C1A17]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:border focus:border-[#C79738] focus:bg-[#FFFDF9] focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-[#1C1A17] focus:shadow-lg"
      >
        {lang === 'vi' ? 'Bỏ qua đến nội dung chính' : 'Skip to main content'}
      </a>

      <StudioSceneCanvas />

      <StudioNavbar
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
      />

      <main id="main" className="relative z-10">
        <HeroStudioSection lang={lang} />
        <AboutExpertiseSection lang={lang} />
        <EngineeringArsenalSection lang={lang} />
        <ShowcaseProjectsSection
          lang={lang}
          activeIndex={activeProjectIndex}
          onSelectIndex={setActiveProjectIndex}
        />
        <AiSpotlightAndContactSection lang={lang} />
      </main>
    </div>
  );
}

export default App;
