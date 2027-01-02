import type { ComponentRef, MouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Language, OWNER_PROFILE, PERSONAL_PHOTOS } from '../data/profileData';
import { spatialStore } from '../lib/spatialStore';

interface AboutExpertiseSectionProps {
  lang: Language;
}

const CHAPTER_COUNT = PERSONAL_PHOTOS.length;

const CHAPTER_STAGES: { code: string; label: { vi: string; en: string } }[] = [
  { code: '01', label: { vi: 'Định danh', en: 'Identity' } },
  { code: '02', label: { vi: 'Khẩu hiệu', en: 'Ethos' } },
  { code: '03', label: { vi: 'Vai trò', en: 'Roles' } },
  { code: '04', label: { vi: 'Mục tiêu 2027', en: '2027 Vision' } },
];

export function AboutExpertiseSection({ lang }: AboutExpertiseSectionProps) {
  const trackRef = useRef<ComponentRef<'div'>>(null);
  const stickyRef = useRef<ComponentRef<'div'>>(null);
  const progressBarRef = useRef<ComponentRef<'div'>>(null);
  const tiltFrameRef = useRef<ComponentRef<'div'>>(null);
  const activeIdxRef = useRef(0);

  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const trackEl = trackRef.current;
      const stickyEl = stickyRef.current;
      if (!trackEl || !stickyEl) return;

      const trackRect = trackEl.getBoundingClientRect();
      const stickyHeight = stickyEl.getBoundingClientRect().height || window.innerHeight;
      const scrollable = Math.max(1, trackRect.height - stickyHeight);
      const raw = -trackRect.top / scrollable;
      const clamped = Math.min(0.9999, Math.max(0, raw));

      // Smooth GPU scaleX width update with zero per-frame React re-renders
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamped.toFixed(4)})`;
      }

      const nextIdx = Math.min(CHAPTER_COUNT - 1, Math.floor(clamped * CHAPTER_COUNT));
      if (nextIdx !== activeIdxRef.current) {
        activeIdxRef.current = nextIdx;
        setActiveChapter(nextIdx);
        spatialStore.setActivePhotoIndex(nextIdx);
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  const handleDeckMouseMove = (ev: MouseEvent) => {
    const el = tiltFrameRef.current;
    if (!el || spatialStore.reducedMotion) return;
    const rect = el.getBoundingClientRect();
    const nx = (ev.clientX - rect.left) / rect.width - 0.5;
    const ny = (ev.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--tilt-rx', `${(-ny * 7).toFixed(2)}deg`);
    el.style.setProperty('--tilt-ry', `${(nx * 9).toFixed(2)}deg`);
  };

  const handleDeckMouseLeave = () => {
    const el = tiltFrameRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-rx', '0deg');
    el.style.setProperty('--tilt-ry', '0deg');
  };

  const activePhoto = PERSONAL_PHOTOS[activeChapter] ?? PERSONAL_PHOTOS[0]!;

  return (
    <section
      id="about"
      className="mx-auto max-w-7xl scroll-mt-20 px-5 sm:px-8 lg:px-12"
    >
      {/* 100% Pure Scroll-Driven Sticky Stage: no click buttons, just smooth scroll through 01 -> 04 */}
      <div ref={trackRef} className="relative h-[340vh]">
        <div
          ref={stickyRef}
          className="sticky top-0 flex h-[100dvh] flex-col justify-center pt-20 pb-6"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
            {/* Left Column (Cols 1-5): Smooth Crossfade Double-Bezel Portrait */}
            <div className="mx-auto w-full max-w-[360px] sm:max-w-[400px] lg:col-span-5 lg:max-w-[420px]">
              <div
                onMouseMove={handleDeckMouseMove}
                onMouseLeave={handleDeckMouseLeave}
                style={{ perspective: '1100px' }}
                className="relative"
              >
                <div
                  ref={tiltFrameRef}
                  style={{
                    transform: 'rotateX(var(--tilt-rx, 0deg)) rotateY(var(--tilt-ry, 0deg))',
                    transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className="double-bezel"
                >
                  <div className="double-bezel-inner relative overflow-hidden p-2">
                    <div className="relative aspect-[4/5] max-h-[58dvh] w-full overflow-hidden rounded-2xl bg-[#F4F1EA]">
                      {PERSONAL_PHOTOS.map((photo, idx) => {
                        const isVisible = idx === activeChapter;
                        return (
                          <img
                            key={photo.id}
                            src={photo.src}
                            alt={`Kim Khanh (Karl) Cap — ${photo.tag[lang]}`}
                            className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${photo.objectPosition} ${
                              isVisible ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
                            }`}
                          />
                        );
                      })}

                      {/* Subtle Golden Optical Scanline per Chapter Switch */}
                      <div
                        key={activePhoto.id}
                        aria-hidden="true"
                        className="holo-scan-beam pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-[#ECCB69]/40 to-[#C79738]/75"
                      />

                      <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border border-[#E6DFCE] bg-[#FFFDF9]/92 px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-wider uppercase text-[#976B1B] backdrop-blur-md">
                        <span>
                          {activePhoto.chapterCode} / 04 · {activePhoto.tag[lang]}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-3 font-mono text-xs leading-relaxed text-[#666057]">
                {activePhoto.aiObservation[lang]}
              </p>
            </div>

            {/* Right Column (Cols 6-12): Pure Scroll-Linked Editorial Story */}
            <div className="lg:col-span-7">
              <div className="max-w-xl">
                {/* Passive 4-Step Golden Scroll Progress Indicator */}
                <div className="mb-5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold tracking-wider uppercase">
                    {CHAPTER_STAGES.map((st, idx) => (
                      <span
                        key={st.code}
                        className={`transition-colors duration-300 ${
                          idx === activeChapter ? 'text-[#976B1B]' : 'text-[#666057]/55'
                        }`}
                      >
                        {st.code} {st.label[lang]}
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 h-0.5 w-full overflow-hidden rounded-full bg-[#E6DFCE]">
                    <div
                      ref={progressBarRef}
                      style={{ transform: 'scaleX(0)' }}
                      className="h-full w-full origin-left bg-gradient-to-r from-[#C79738] to-[#ECCB69]"
                    />
                  </div>
                </div>

                <h2 className="section-headline font-bold text-[#1C1A17]">
                  {OWNER_PROFILE.displayName} —{' '}
                  <span className="font-serif-accent gold-gradient-text font-normal">
                    Software &amp; AI Engineer
                  </span>
                </h2>

                <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-[#1C1A17] sm:text-lg">
                  {activePhoto.narrative[lang]}
                </p>

                <blockquote className="mt-6 border-l-2 border-[#C79738] py-1 pl-5">
                  <p className="font-serif-accent text-xl leading-snug text-[#1C1A17] sm:text-2xl">
                    &ldquo;{OWNER_PROFILE.motto}&rdquo;
                  </p>
                  <footer className="mt-2 font-mono text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                    {lang === 'vi' ? 'KHẨU HIỆU CÁ NHÂN · QUẢNG TRỊ → ĐÀ NẴNG' : 'PERSONAL ETHOS · QUANG TRI → DA NANG'}
                  </footer>
                </blockquote>

                {/* Clean 3-Column Hairline Spec Grid */}
                <div className="mt-7 grid grid-cols-1 divide-y divide-[#E6DFCE] border-y border-[#E6DFCE] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="py-3.5 sm:pr-4">
                    <div className="font-mono text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                      {lang === 'vi' ? 'SINH 2005 · DUT' : 'BORN 2005 · DUT'}
                    </div>
                    <div className="mt-1 text-sm font-bold text-[#1C1A17]">
                      {lang === 'vi' ? 'Dự kiến tốt nghiệp 2027' : 'Graduating 2027'}
                    </div>
                  </div>

                  <div className="py-3.5 sm:px-4">
                    <div className="font-mono text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                      {lang === 'vi' ? 'QUÊ QUÁN' : 'HOMETOWN'}
                    </div>
                    <div className="mt-1 text-sm font-bold text-[#1C1A17]">
                      {OWNER_PROFILE.hometown[lang]}
                    </div>
                  </div>

                  <div className="py-3.5 sm:pl-4">
                    <div className="font-mono text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                      {lang === 'vi' ? 'NGOẠI NGỮ' : 'LANGUAGE'}
                    </div>
                    <div className="mt-1 text-sm font-bold text-[#1C1A17]">
                      CEFR C1 · TOEIC 865
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
