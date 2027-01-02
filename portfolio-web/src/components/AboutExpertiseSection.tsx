import type { ComponentRef, KeyboardEvent, MouseEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pause,
  Play,
  Quote,
  Radar,
  ScanEye,
} from 'lucide-react';
import { Language, OWNER_PROFILE, PERSONAL_PHOTOS } from '../data/profileData';
import { AiFocusZone, AiSentinelMode, spatialStore } from '../lib/spatialStore';

interface AboutExpertiseSectionProps {
  lang: Language;
}

const CHAPTER_COUNT = PERSONAL_PHOTOS.length;

export function AboutExpertiseSection({ lang }: AboutExpertiseSectionProps) {
  const trackRef = useRef<ComponentRef<'div'>>(null);
  const stickyRef = useRef<ComponentRef<'div'>>(null);
  const tiltFrameRef = useRef<ComponentRef<'div'>>(null);
  const activeIdxRef = useRef(0);
  const scrollLockRef = useRef(false);

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [aiMode, setAiMode] = useState<AiSentinelMode>(spatialStore.aiMode);
  const [aiFocusZone, setAiFocusZone] = useState<AiFocusZone>(spatialStore.aiFocusZone);
  const [isAutoCycle, setIsAutoCycle] = useState(false);

  useEffect(() => {
    return spatialStore.subscribe(() => {
      setAiMode(spatialStore.aiMode);
      setAiFocusZone(spatialStore.aiFocusZone);
      if (spatialStore.activePhotoIndex !== activeIdxRef.current) {
        activeIdxRef.current = spatialStore.activePhotoIndex;
        setActivePhotoIdx(spatialStore.activePhotoIndex);
      }
    });
  }, []);

  const commitChapterIndex = useCallback((idx: number) => {
    const safeIdx = Math.max(0, Math.min(CHAPTER_COUNT - 1, idx));
    if (safeIdx === activeIdxRef.current) return;
    activeIdxRef.current = safeIdx;
    setActivePhotoIdx(safeIdx);
    spatialStore.setActivePhotoIndex(safeIdx);
  }, []);

  // Scroll-linked scrollytelling on desktop: scrubs chapters 01..04 without per-frame setState
  useEffect(() => {
    let rafId = 0;
    const syncChapterFromTrack = () => {
      rafId = 0;
      if (scrollLockRef.current || window.innerWidth < 1024) return;
      const trackEl = trackRef.current;
      const stickyEl = stickyRef.current;
      if (!trackEl || !stickyEl) return;

      const trackRect = trackEl.getBoundingClientRect();
      const stickyHeight = stickyEl.getBoundingClientRect().height || window.innerHeight * 0.85;
      const stickyTopOffset = 64;
      const scrollableDistance = trackRect.height - stickyHeight;
      if (scrollableDistance <= 40) return;

      const raw = (stickyTopOffset - trackRect.top) / scrollableDistance;
      if (raw < -0.05 || raw > 1.05) return;

      const clamped = Math.min(0.9999, Math.max(0, raw));
      const nextIdx = Math.min(CHAPTER_COUNT - 1, Math.floor(clamped * CHAPTER_COUNT));
      if (nextIdx !== activeIdxRef.current) {
        commitChapterIndex(nextIdx);
      }
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncChapterFromTrack);
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined' && trackRef.current
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]?.isIntersecting) {
                scheduleSync();
              }
            },
            { threshold: [0, 0.25, 0.5, 0.75, 1] }
          )
        : null;

    if (observer && trackRef.current) {
      observer.observe(trackRef.current);
    }

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
    };
  }, [commitChapterIndex]);

  // Optional auto-presentation cycling through all 4 portraits & narratives
  useEffect(() => {
    if (!isAutoCycle) return;
    const timer = window.setInterval(() => {
      const next = (activeIdxRef.current + 1) % CHAPTER_COUNT;
      commitChapterIndex(next);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isAutoCycle, commitChapterIndex]);

  const selectPhotoChapter = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(CHAPTER_COUNT - 1, idx));
    activeIdxRef.current = safeIdx;
    setActivePhotoIdx(safeIdx);
    spatialStore.setActivePhotoIndex(safeIdx);

    if (window.innerWidth >= 1024 && trackRef.current && stickyRef.current) {
      const trackRect = trackRef.current.getBoundingClientRect();
      const stickyHeight = stickyRef.current.getBoundingClientRect().height || window.innerHeight * 0.85;
      const scrollableDistance = trackRect.height - stickyHeight;
      if (scrollableDistance > 60) {
        const trackTopDoc = window.scrollY + trackRect.top;
        const targetFraction = (safeIdx + 0.48) / CHAPTER_COUNT;
        const targetY = trackTopDoc - 64 + targetFraction * scrollableDistance;
        scrollLockRef.current = true;
        window.scrollTo({
          top: Math.max(0, targetY),
          behavior: spatialStore.reducedMotion ? 'auto' : 'smooth',
        });
        window.setTimeout(() => {
          scrollLockRef.current = false;
        }, 720);
      }
    }
  };

  const handlePhotoKey = (ev: KeyboardEvent, idx: number) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      selectPhotoChapter(idx);
    }
  };

  const handleStepKey = (ev: KeyboardEvent, delta: number) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      selectPhotoChapter((activePhotoIdx + delta + CHAPTER_COUNT) % CHAPTER_COUNT);
    }
  };

  const handleToggleAutoKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      setIsAutoCycle((prev) => !prev);
    }
  };

  const handleWaveKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      spatialStore.triggerRobotWave();
    }
  };

  const handleExplodeKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      spatialStore.setAiMode(aiMode === 'explode' ? 'perceive' : 'explode');
    }
  };

  // GPU-only tilt via CSS custom properties — zero React re-renders per pixel
  const handleDeckMouseMove = (ev: MouseEvent) => {
    const el = tiltFrameRef.current;
    if (!el || spatialStore.reducedMotion) return;
    const rect = el.getBoundingClientRect();
    const nx = (ev.clientX - rect.left) / rect.width - 0.5;
    const ny = (ev.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--tilt-rx', `${(-ny * 9).toFixed(2)}deg`);
    el.style.setProperty('--tilt-ry', `${(nx * 11).toFixed(2)}deg`);
  };

  const handleDeckMouseLeave = () => {
    const el = tiltFrameRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-rx', '0deg');
    el.style.setProperty('--tilt-ry', '0deg');
  };

  const activePhoto = PERSONAL_PHOTOS[activePhotoIdx] ?? PERSONAL_PHOTOS[0]!;
  const isExploding = aiMode === 'explode';

  return (
    <section
      id="about"
      className="relative mx-auto max-w-7xl scroll-mt-16 px-5 py-12 sm:px-8 lg:px-12"
    >
      <div ref={trackRef} className="relative lg:min-h-[265vh]">
        <div
          ref={stickyRef}
          className="flex min-h-[calc(100dvh-5rem)] flex-col justify-center py-6 lg:sticky lg:top-16"
        >
          {/* Section Editorial Header */}
          <div className="mb-6 max-w-2xl">
            <p className="font-display-title text-xs font-bold tracking-[0.16em] uppercase text-[#976B1B]">
              {lang === 'vi' ? 'CHÂN DUNG & TRÌNH CHIẾU AI 3D' : 'HOLOGRAPHIC PROFILE & 3D AI OBSERVER'}
            </p>
            <h2 className="section-headline mt-2 font-bold text-[#1C1A17]">
              {lang === 'vi' ? (
                <>
                  Cáp Kim Khánh{' '}
                  <span className="font-serif-accent gold-gradient-text font-normal">
                    qua lăng kính AI
                  </span>
                </>
              ) : (
                <>
                  Cap Kim Khanh{' '}
                  <span className="font-serif-accent gold-gradient-text font-normal">
                    Through 3D AI
                  </span>
                </>
              )}
            </h2>
          </div>

          {/* Mobile/Tablet Open Stage Spacer so the 3D AI Sentinel appears cleanly above */}
          <div className="h-[250px] lg:hidden" aria-hidden="true" />

          {/* Asymmetric 3-Column Holographic Theater */}
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-7">
            {/* Column 1 (Cols 1-4): Holographic Portrait Frame with AI Scanline */}
            <div
              className="mx-auto w-full max-w-md lg:col-span-4 lg:mx-0"
              onMouseEnter={() => spatialStore.setAiFocusZone('photo')}
            >
              <div
                onMouseMove={handleDeckMouseMove}
                onMouseLeave={handleDeckMouseLeave}
                style={{ perspective: '1100px' }}
                className="relative"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-2 -rotate-2 rounded-3xl border border-[#C79738]/40 bg-[#F4F1EA]"
                />

                <div
                  ref={tiltFrameRef}
                  style={{
                    transform: 'rotateX(var(--tilt-rx, 0deg)) rotateY(var(--tilt-ry, 0deg))',
                    transition: 'transform 220ms ease-out',
                  }}
                  className="relative overflow-hidden rounded-3xl border border-[#C79738]/65 bg-[#FFFDF8] p-3 shadow-[0_30px_70px_-24px_hsl(38_28%_35%_/_0.26)]"
                >
                  <div className="relative overflow-hidden rounded-2xl bg-[#F4F1EA]">
                    <img
                      src={activePhoto.src}
                      alt={`Cáp Kim Khánh — ${activePhoto.tag[lang]}`}
                      className={`aspect-[3/4] w-full object-cover transition-all duration-300 ${activePhoto.objectPosition}`}
                    />

                    {/* Re-triggered Golden Optical AI Scanline */}
                    <div
                      key={activePhoto.id}
                      aria-hidden="true"
                      className="holo-scan-beam pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-[#ECCB69]/45 to-[#D4A23A]/85"
                    />

                    {/* Corner Precision Optical HUD Brackets */}
                    <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 h-4 w-4 border-t-2 border-l-2 border-[#ECCB69]" />
                    <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t-2 border-r-2 border-[#ECCB69]" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-[#ECCB69]" />
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-r-2 border-b-2 border-[#ECCB69]" />

                    {/* Top AI Vision Tag */}
                    <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C79738]/55 bg-[#1C1A17]/82 px-3 py-1 text-[10px] font-bold tracking-wider uppercase text-[#ECCB69] backdrop-blur-md">
                        <ScanEye className="h-3 w-3" aria-hidden="true" />
                        <span>AI VISION · {activePhoto.chapterCode}/04</span>
                      </span>
                      <span className="rounded-full bg-[#FCFBF7]/90 px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase text-[#976B1B]">
                        {activePhoto.tag[lang]}
                      </span>
                    </div>
                  </div>

                  {/* AI Visual Observation Strip under Image */}
                  <div className="mt-3 rounded-xl border border-[#E6DFCE] bg-[#FCFBF7] px-3 py-2.5">
                    <p className="text-xs leading-relaxed text-[#666057]">
                      {activePhoto.aiObservation[lang]}
                    </p>
                  </div>
                </div>
              </div>

              {/* 4-Photo Filmstrip */}
              <div
                className="mt-4 grid grid-cols-4 gap-2"
                role="tablist"
                aria-label={lang === 'vi' ? 'Chọn khung ảnh chân dung' : 'Select holographic portrait'}
              >
                {PERSONAL_PHOTOS.map((photo, idx) => {
                  const isSelected = idx === activePhotoIdx;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-label={`${photo.chapterCode} · ${photo.tag[lang]}`}
                      onClick={() => selectPhotoChapter(idx)}
                      onKeyDown={(ev) => handlePhotoKey(ev, idx)}
                      className={`group relative min-h-11 overflow-hidden rounded-xl border p-1 transition-all duration-200 ${
                        isSelected
                          ? 'border-[#C79738] bg-[#FFFDF8] shadow-md'
                          : 'border-[#E6DFCE] bg-[#F4F1EA]/80 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={photo.src}
                        alt={photo.tag[lang]}
                        className={`aspect-square w-full rounded-lg object-cover ${photo.objectPosition}`}
                        loading="lazy"
                      />
                      <span
                        className={`mt-1 block h-1 w-full rounded-full transition-colors ${
                          isSelected ? 'bg-[#C79738]' : 'bg-[#E6DFCE]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Column 2 (Cols 5-8): AI-Narrated Story & Telemetry Module */}
            <article
              className="luxury-surface flex flex-col justify-between rounded-3xl p-6 sm:p-7 lg:col-span-4"
              onMouseEnter={() => spatialStore.setAiFocusZone('story')}
            >
              <div>
                {/* Dynamic AI Gaze Indicator */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#C79738]/45 bg-[#1C1A17] px-3 py-1.5 text-[11px] font-bold tracking-wider uppercase text-[#ECCB69]">
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {aiFocusZone === 'photo'
                        ? lang === 'vi'
                          ? 'AI ĐANG QUAN SÁT ẢNH'
                          : 'AI SCANNING PORTRAIT'
                        : lang === 'vi'
                          ? 'AI ĐANG THUYẾT MINH HỒ SƠ'
                          : 'AI NARRATING BIO'}
                    </span>
                  </span>

                  <span className="font-mono text-xs font-bold text-[#976B1B]">
                    CH.{activePhoto.chapterCode} / 04
                  </span>
                </div>

                <h3 className="mt-4 font-display-title text-2xl leading-tight font-bold text-[#1C1A17]">
                  {activePhoto.headline[lang]}
                </h3>

                <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-[#666057] sm:text-base">
                  {activePhoto.narrative[lang]}
                </p>

                {/* Chapter-Specific Focal Display: Signature Motto on Chapter 02, Telemetry Tiles otherwise */}
                {activePhotoIdx === 1 ? (
                  <blockquote className="mt-5 rounded-2xl border border-[#C79738]/55 bg-gradient-to-br from-[#FFFDF8] to-[#F5EFE0] p-4">
                    <div className="flex items-start gap-2.5">
                      <Quote className="mt-0.5 h-4 w-4 shrink-0 text-[#C79738]" aria-hidden="true" />
                      <div>
                        <p className="font-serif-accent text-lg leading-snug text-[#1C1A17]">
                          &ldquo;{OWNER_PROFILE.motto}&rdquo;
                        </p>
                        <footer className="mt-1.5 text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                          {lang === 'vi' ? 'Khẩu hiệu cá nhân' : 'Personal Motto'}
                        </footer>
                      </div>
                    </div>
                  </blockquote>
                ) : (
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    {activePhoto.highlights.map((item, hi) => (
                      <div
                        key={`hl-${hi}`}
                        className="rounded-2xl border border-[#E6DFCE] bg-[#FCFBF7] p-3.5"
                      >
                        <div className="text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                          {item.label[lang]}
                        </div>
                        <div className="mt-1 text-sm font-bold text-[#1C1A17]">
                          {item.value[lang]}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <p className="mt-4 border-l-2 border-[#C79738] pl-3 text-xs leading-relaxed text-[#666057]">
                  {activePhoto.caption[lang]}
                </p>
              </div>

              {/* Playback + Direct 3D AI Controls */}
              <div className="mt-6 space-y-3 border-t border-[#E6DFCE] pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={lang === 'vi' ? 'Ảnh trước' : 'Previous chapter'}
                      onClick={() => selectPhotoChapter((activePhotoIdx - 1 + CHAPTER_COUNT) % CHAPTER_COUNT)}
                      onKeyDown={(ev) => handleStepKey(ev, -1)}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[#E6DFCE] bg-[#FCFBF7] text-[#1C1A17] transition-colors hover:border-[#C79738]"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={lang === 'vi' ? 'Ảnh tiếp theo' : 'Next chapter'}
                      onClick={() => selectPhotoChapter((activePhotoIdx + 1) % CHAPTER_COUNT)}
                      onKeyDown={(ev) => handleStepKey(ev, 1)}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[#E6DFCE] bg-[#FCFBF7] text-[#1C1A17] transition-colors hover:border-[#C79738]"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-pressed={isAutoCycle}
                    onClick={() => setIsAutoCycle((prev) => !prev)}
                    onKeyDown={handleToggleAutoKey}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-xs font-bold transition-colors ${
                      isAutoCycle
                        ? 'border-[#C79738] bg-[#1C1A17] text-[#FCFBF7]'
                        : 'border-[#E6DFCE] bg-[#FCFBF7] text-[#1C1A17] hover:border-[#C79738]'
                    }`}
                  >
                    {isAutoCycle ? (
                      <Pause className="h-3.5 w-3.5 text-[#ECCB69]" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
                    )}
                    <span>
                      {isAutoCycle
                        ? lang === 'vi'
                          ? 'Đang tự trình chiếu'
                          : 'Auto Cycle On'
                        : lang === 'vi'
                          ? 'Tự động Trình chiếu'
                          : 'Auto Cycle'}
                    </span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => spatialStore.triggerRobotWave()}
                    onKeyDown={handleWaveKey}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#E6DFCE] bg-[#FCFBF7] px-3 text-xs font-bold text-[#1C1A17] transition-colors hover:border-[#C79738]"
                  >
                    <Radar className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
                    <span>{lang === 'vi' ? 'Quét Xung AI' : 'Pulse Scan'}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={isExploding}
                    onClick={() => spatialStore.setAiMode(isExploding ? 'perceive' : 'explode')}
                    onKeyDown={handleExplodeKey}
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-bold transition-colors ${
                      isExploding
                        ? 'border-[#C79738] bg-[#1C1A17] text-[#FCFBF7]'
                        : 'border-[#E6DFCE] bg-[#FCFBF7] text-[#1C1A17] hover:border-[#C79738]'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
                    <span>{lang === 'vi' ? 'Bóc tách AI' : 'Explode AI'}</span>
                  </button>
                </div>
              </div>
            </article>

            {/* Column 3 (Cols 9-12): Open 3D Stage for Floating AI Sentinel Presenter */}
            <div className="pointer-events-none hidden min-h-[460px] flex-col items-center justify-end pb-2 lg:col-span-4 lg:flex">
              <div className="rounded-full border border-[#E6DFCE] bg-[#FCFBF7]/85 px-4 py-2 text-center text-[11px] font-normal text-[#666057] backdrop-blur-md">
                {lang === 'vi'
                  ? 'Rê chuột vào Ảnh hoặc Hồ sơ để AI xoay hướng quan sát · Cuộn để qua từng ảnh'
                  : 'Hover Portrait or Bio to steer AI gaze · Scroll to step through chapters'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
