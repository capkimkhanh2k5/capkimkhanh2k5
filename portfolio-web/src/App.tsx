import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { AboutExpertiseSection } from './components/AboutExpertiseSection';
import { AiSpotlightAndContactSection } from './components/AiSpotlightAndContactSection';
import { EngineeringArsenalSection } from './components/EngineeringArsenalSection';
import { HeroStudioSection } from './components/HeroStudioSection';
import { LiveRagPipelineSection } from './components/LiveRagPipelineSection';
import { ShowcaseProjectsSection } from './components/ShowcaseProjectsSection';
import { StudioNavbar } from './components/StudioNavbar';
import { Language } from './data/profileData';
import { spatialStore } from './lib/spatialStore';
import { StudioSceneCanvas } from './three/StudioSceneCanvas';

function computeViewportCoverage(id: string): number {
  const el = document.getElementById(id);
  if (!el) return 0;
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  const visible = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));
  const coverage = visible / Math.min(vh, Math.max(1, rect.height));
  const t = Math.max(0, Math.min(1, (coverage - 0.18) / 0.48));
  return t * t * (3 - 2 * t);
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

      const lensW = computeViewportCoverage('about');
      const latticeW = computeViewportCoverage('rag-engine') * (1 - lensW);
      const projectsW = computeViewportCoverage('projects') * (1 - latticeW) * (1 - lensW);
      const arsenalW = computeViewportCoverage('arsenal');
      const rawHero = window.scrollY < 140 ? 1 : computeViewportCoverage('top');
      const heroW = rawHero * (1 - lensW) * (1 - latticeW) * (1 - projectsW) * (1 - arsenalW);

      spatialStore.setStageWeights(heroW, lensW, latticeW, projectsW);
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
        gsap.from('main > section, main > div > section', {
          opacity: 0,
          y: 18,
          duration: 0.65,
          stagger: 0.07,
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
        <LiveRagPipelineSection lang={lang} />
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
