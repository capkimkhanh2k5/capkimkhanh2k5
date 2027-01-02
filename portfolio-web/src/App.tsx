import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { AboutExpertiseSection } from './components/AboutExpertiseSection';
import { AiSentinelStageSection } from './components/AiSentinelStageSection';
import { AiSpotlightAndContactSection } from './components/AiSpotlightAndContactSection';
import { HeroStudioSection } from './components/HeroStudioSection';
import { LiveRagPipelineSection } from './components/LiveRagPipelineSection';
import { QuangTriHeritageSection } from './components/QuangTriHeritageSection';
import { ShowcaseProjectsSection } from './components/ShowcaseProjectsSection';
import { StudioNavbar } from './components/StudioNavbar';
import { Language } from './data/profileData';
import { spatialStore } from './lib/spatialStore';
import { StudioSceneCanvas } from './three/StudioSceneCanvas';

function computeSectionFocus(id: string): number {
  const el = document.getElementById(id);
  if (!el) return 0;
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  const center = rect.top + rect.height * 0.5;
  const dist = Math.abs(center - vh * 0.5);
  const maxSpan = vh * 0.65 + rect.height * 0.25;
  const raw = Math.max(0, 1 - dist / maxSpan);
  const sharpened = Math.max(0, (raw - 0.28) / 0.72);
  return sharpened * sharpened * (3 - 2 * sharpened);
}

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

      // Pure DOM-measured stage weights prevent overlapping hero sculptures across viewports
      const rawHero = window.scrollY < 160 ? 1 : computeSectionFocus('top');
      const rawSentinel = computeSectionFocus('ai-sentinel');
      const heroW = rawHero >= rawSentinel ? rawHero : 0;
      const sentinelW = rawSentinel > rawHero ? rawSentinel : 0;
      const projectsW = computeSectionFocus('projects');

      spatialStore.setStageWeights(heroW, sentinelW, projectsW);
    };

    updateScroll();
    window.addEventListener('resize', updateScroll, { passive: true });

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
        gsap.from('main > section:not(#hometown), main > div > section:not(#hometown)', {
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
      window.removeEventListener('resize', updateScroll);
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
        <AiSentinelStageSection lang={lang} />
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
