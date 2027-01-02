import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { AboutExpertiseSection } from './components/AboutExpertiseSection';
import { AiSpotlightAndContactSection } from './components/AiSpotlightAndContactSection';
import { HeroStudioSection } from './components/HeroStudioSection';
import { LiveRagPipelineSection } from './components/LiveRagPipelineSection';
import { QuangTriHeritageSection } from './components/QuangTriHeritageSection';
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

    const updateScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      spatialStore.setScrollProgress(window.scrollY / maxScroll);
    };

    updateScroll();

    let lenis: Lenis | null = null;
    let rafId = 0;

    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.15,
        smoothWheel: true,
      });

      lenis.on('scroll', updateScroll);

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    } else {
      window.addEventListener('scroll', updateScroll, { passive: true });
    }

    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        gsap.from('main > section, main > div > section', {
          opacity: 0,
          y: 20,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform',
        });
      }
    });

    return () => {
      ctx.revert();
      if (rafId) window.cancelAnimationFrame(rafId);
      lenis?.destroy();
      window.removeEventListener('scroll', updateScroll);
    };
  }, []);

  return (
    <div className="relative min-h-screen text-[#1C1A17]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:border focus:border-[#C79738] focus:bg-[#FCFBF7] focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-[#1C1A17] focus:shadow-lg"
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
        <QuangTriHeritageSection lang={lang} />
        <LiveRagPipelineSection lang={lang} />
        <ShowcaseProjectsSection
          lang={lang}
          activeIndex={activeProjectIndex}
          onSelectIndex={setActiveProjectIndex}
        />
        <AiSpotlightAndContactSection
          lang={lang}
          onSelectProjectIndex={setActiveProjectIndex}
        />
      </main>
    </div>
  );
}

export default App;
