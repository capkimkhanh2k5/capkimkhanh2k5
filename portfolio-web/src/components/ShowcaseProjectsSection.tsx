import type { ComponentRef, KeyboardEvent } from 'react';
import { useEffect, useRef } from 'react';
import { ExternalLink, Layers, ShieldCheck } from 'lucide-react';
import { Language, PROJECT_CLUSTERS } from '../data/profileData';
import { spatialStore } from '../lib/spatialStore';

interface ShowcaseProjectsSectionProps {
  lang: Language;
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

const PROJECT_COUNT = PROJECT_CLUSTERS.length;

export function ShowcaseProjectsSection({
  lang,
  activeIndex,
  onSelectIndex,
}: ShowcaseProjectsSectionProps) {
  const trackRef = useRef<ComponentRef<'div'>>(null);
  const stickyRef = useRef<ComponentRef<'div'>>(null);
  const cursorOverrideRef = useRef(false);
  const lastScrollIdxRef = useRef(activeIndex);

  const activeProject = PROJECT_CLUSTERS[activeIndex] ?? PROJECT_CLUSTERS[0]!;

  const activateProject = (idx: number, fromCursor: boolean) => {
    const safeIdx = Math.max(0, Math.min(PROJECT_COUNT - 1, idx));
    if (fromCursor) {
      cursorOverrideRef.current = true;
    }
    if (safeIdx !== activeIndex) {
      onSelectIndex(safeIdx);
      spatialStore.setActiveProjectIndex(safeIdx);
    }
  };

  // Scroll-scrubbed switching across 01 -> 02 -> 03 when user scrolls without hovering the list
  useEffect(() => {
    let rafId = 0;

    const updateOnScroll = () => {
      rafId = 0;
      if (cursorOverrideRef.current || window.innerWidth < 1024) return;
      const trackEl = trackRef.current;
      const stickyEl = stickyRef.current;
      if (!trackEl || !stickyEl) return;

      const trackRect = trackEl.getBoundingClientRect();
      const stickyHeight = stickyEl.getBoundingClientRect().height || window.innerHeight * 0.85;
      const scrollable = trackRect.height - stickyHeight;
      if (scrollable <= 40) return;

      const raw = (80 - trackRect.top) / scrollable;
      if (raw < -0.05 || raw > 1.05) return;

      const clamped = Math.min(0.9999, Math.max(0, raw));
      const nextIdx = Math.min(PROJECT_COUNT - 1, Math.floor(clamped * PROJECT_COUNT));
      if (nextIdx !== lastScrollIdxRef.current) {
        lastScrollIdxRef.current = nextIdx;
        onSelectIndex(nextIdx);
        spatialStore.setActiveProjectIndex(nextIdx);
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateOnScroll);
      }
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [onSelectIndex]);

  const handleRowKey = (ev: KeyboardEvent, idx: number) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      activateProject(idx, true);
    }
  };

  return (
    <section
      id="projects"
      className="mx-auto max-w-7xl scroll-mt-20 px-5 sm:px-8 lg:px-12"
    >
      <div ref={trackRef} className="relative py-16 lg:h-[220vh] lg:py-0">
        <div
          ref={stickyRef}
          className="flex flex-col justify-center lg:sticky lg:top-0 lg:h-[100dvh] lg:pt-20 lg:pb-8"
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-[#976B1B]">
                {lang === 'vi' ? 'BỘ SƯU TẬP 3 DỰ ÁN TRỌNG TÂM' : 'SELECTED FLAGSHIP SYSTEMS'}
              </p>
              <h2 className="section-headline mt-2 font-bold text-[#1C1A17]">
                {lang === 'vi' ? (
                  <>
                    3 Hệ thống AI Thực tế{' '}
                    <span className="font-serif-accent gold-gradient-text font-normal">
                      vận hành toàn trình
                    </span>
                  </>
                ) : (
                  <>
                    3 Flagship AI Systems{' '}
                    <span className="font-serif-accent gold-gradient-text font-normal">
                      shipped end-to-end
                    </span>
                  </>
                )}
              </h2>
            </div>

            <p className="font-mono text-xs text-[#666057]">
              {lang === 'vi'
                ? 'Lướt con trỏ hoặc cuộn để chuyển đổi giữa 3 dự án'
                : 'Glide cursor or scroll to preview all 3 systems'}
            </p>
          </div>

          {/* Cursor-Hover Project Index Left + Crossfade Artwork & Architecture Right */}
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left (Cols 1-5): Cursor-Hover Interactive Project List */}
            <div
              onMouseLeave={() => {
                cursorOverrideRef.current = false;
              }}
              className="divide-y divide-[#E6DFCE] border-y border-[#E6DFCE] lg:col-span-5"
              role="tablist"
              aria-label={lang === 'vi' ? 'Danh sách 3 dự án trọng tâm' : 'Flagship project list'}
            >
              {PROJECT_CLUSTERS.map((proj, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <div
                    key={proj.id}
                    role="tab"
                    tabIndex={0}
                    aria-selected={isSelected}
                    onMouseEnter={() => activateProject(idx, true)}
                    onPointerEnter={() => activateProject(idx, true)}
                    onFocus={() => activateProject(idx, true)}
                    onClick={() => activateProject(idx, true)}
                    onKeyDown={(ev) => handleRowKey(ev, idx)}
                    className={`hairline-row relative cursor-pointer px-4 py-5 outline-none transition-colors ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#F7EFE0]/75 via-[#FFFDF9] to-transparent'
                        : 'hover:bg-[#FFFDF9]/60'
                    }`}
                  >
                    {/* Animated Left 24K Gold Active Bar */}
                    <span
                      aria-hidden="true"
                      className={`absolute top-3 bottom-3 left-0 w-0.5 rounded-full bg-[#C79738] transition-opacity duration-300 ${
                        isSelected ? 'opacity-100' : 'opacity-0'
                      }`}
                    />

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-bold text-[#C79738]">
                            {proj.code}
                          </span>
                          <span className="text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                            {proj.category[lang]}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display-title text-xl font-bold text-[#1C1A17] sm:text-2xl">
                          {proj.name}
                        </h3>
                      </div>

                      <span
                        className={`font-mono text-xs font-bold transition-colors ${
                          isSelected ? 'text-[#976B1B]' : 'text-[#666057]/55'
                        }`}
                      >
                        {isSelected ? 'ACTIVE' : '→'}
                      </span>
                    </div>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isSelected ? 'grid-rows-[1fr] opacity-100 pt-3' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                          <ShieldCheck className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
                          <span>{proj.roleBadge}</span>
                        </div>

                        <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-[#1C1A17]">
                          {proj.summary[lang]}
                        </p>
                        <p className="mt-1 max-w-[52ch] text-xs leading-relaxed text-[#666057]">
                          {proj.architectureNote[lang]}
                        </p>

                        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap gap-1.5">
                            {proj.tech.map((item) => (
                              <span
                                key={item}
                                className="rounded-full border border-[#E6DFCE] bg-[#FFFDF9] px-2.5 py-0.5 text-[11px] font-bold text-[#1C1A17]"
                              >
                                {item}
                              </span>
                            ))}
                          </div>

                          <a
                            href={proj.githubUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-bold text-[#976B1B] hover:underline"
                          >
                            <span>GitHub</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right (Cols 6-12): Smooth Crossfade Project Artwork + 4-Step Pipeline */}
            <article className="lg:col-span-7" role="tabpanel">
              <div className="double-bezel">
                <div className="double-bezel-inner p-3 sm:p-4">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#F4F1EA]">
                    {PROJECT_CLUSTERS.map((proj, idx) => {
                      const isVisible = idx === activeIndex;
                      return (
                        <img
                          key={proj.id}
                          src={proj.image}
                          alt={`${proj.name} — ${proj.category[lang]}`}
                          className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            isVisible ? 'scale-100 opacity-100' : 'scale-[1.03] opacity-0'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-4 border-t border-[#E6DFCE] pt-4">
                    <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold tracking-wider uppercase text-[#976B1B]">
                      <span className="inline-flex items-center gap-2">
                        <Layers className="h-4 w-4 text-[#C79738]" aria-hidden="true" />
                        <span>
                          {lang === 'vi'
                            ? `Kiến trúc ${activeProject.name}`
                            : `${activeProject.name} Architecture Flow`}
                        </span>
                      </span>
                      <span>{activeProject.code} / 03</span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 divide-y divide-[#E6DFCE] border-y border-[#E6DFCE] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                      {activeProject.pipeline.map((step) => (
                        <div key={step.stage} className="px-3 py-3">
                          <div className="font-mono text-[10px] font-bold text-[#C79738]">
                            STEP {step.stage}
                          </div>
                          <div className="mt-1 text-xs font-bold text-[#1C1A17]">
                            {step.label[lang]}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#666057]">{step.detail}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
