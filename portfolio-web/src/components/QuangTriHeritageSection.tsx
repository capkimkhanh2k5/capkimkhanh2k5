import type { ComponentRef, KeyboardEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Compass, Flame, Landmark, RotateCcw, Sparkles } from 'lucide-react';
import { Language, OWNER_PROFILE } from '../data/profileData';
import { spatialStore } from '../lib/spatialStore';
import { QuangTriCitadelScene } from '../three/QuangTriCitadelScene';

interface QuangTriHeritageSectionProps {
  lang: Language;
}

interface HeritageChapter {
  id: number;
  code: string;
  targetProgress: number;
  title: { vi: string; en: string };
  subtitle: { vi: string; en: string };
  story: { vi: string; en: string };
}

const HERITAGE_CHAPTERS: HeritageChapter[] = [
  {
    id: 0,
    code: '01',
    targetProgress: 0.04,
    title: {
      vi: 'Toàn cảnh Thành vuông Vauban',
      en: 'Square Vauban Fortress Overview',
    },
    subtitle: {
      vi: 'Quê hương Quảng Trị · Kiến trúc 1837',
      en: 'Quang Tri Heritage · 1837 Architecture',
    },
    story: {
      vi: 'Thành cổ Quảng Trị tọa lạc bên dòng Thạch Hãn với bốn tường thành vuông vắn, bốn pháo đài góc nhô ra và hào nước bao bọc — nơi khởi nguồn cho hành trình của Cáp Kim Khánh.',
      en: 'Quang Tri Ancient Citadel stands along the Thach Han River with square Vauban ramparts, four projecting diamond bastions, and a reflective moat — the proud hometown roots of Cap Kim Khanh.',
    },
  },
  {
    id: 1,
    code: '02',
    targetProgress: 0.38,
    title: {
      vi: 'Qua Hào Nước & Vòm Cổng Tiền',
      en: 'Moat Bridge & Front Archway',
    },
    subtitle: {
      vi: 'Bước dưới mái Vọng Lâu Vàng 24K',
      en: 'Passing Beneath the 24K Gold Watchtower',
    },
    story: {
      vi: 'Đi qua nhịp cầu bắc ngang hào nước rực sáng hoa đăng vàng, tiến xuyên qua vòm cuốn Cổng Tiền để bước thẳng vào không gian tĩnh tại giữa lòng di tích.',
      en: 'Crossing the stone-and-gold bridge above floating moat lotus lights, the camera glides straight through the open arched gate beneath the two-tier watchtower.',
    },
  },
  {
    id: 2,
    code: '03',
    targetProgress: 0.65,
    title: {
      vi: 'Tiến vào Lòng Thành Cổ',
      en: 'Inner Courtyard & Quiet Discipline',
    },
    subtitle: {
      vi: 'Cội nguồn bản lĩnh Kỹ sư AI',
      en: 'Where Engineering Resilience Begins',
    },
    story: {
      vi: 'Dọc theo đại lộ rợp bóng cây và những trụ đèn vàng bên trong thành, truyền thống kiên cường của mảnh đất Quảng Trị nuôi dưỡng tinh thần kỷ luật thép trong mọi vai trò Team Lead, AI Engineer, Backend & DevOps.',
      en: 'Along the serene avenue flanked by lantern pillars and sculpted trees, Quang Tri resilience shapes quiet focus and discipline across Team Lead, AI Engineer, Backend, and DevOps work.',
    },
  },
  {
    id: 3,
    code: '04',
    targetProgress: 0.94,
    title: {
      vi: 'Đài Tưởng Niệm & Hoa Đăng Tri Ân',
      en: 'Central Memorial & Gratitude Lanterns',
    },
    subtitle: {
      vi: 'Từ Quảng Trị đến ĐH Bách khoa Đà Nẵng 2027',
      en: 'From Quang Tri to DUT Class of 2027',
    },
    story: {
      vi: 'Trước Đài Tưởng Niệm trung tâm và hàng trăm ánh hoa đăng vươn lên trời cao, mang niềm tự hào quê hương cùng phương châm: “Work so hard that it would be unreasonable for you not to succeed!”.',
      en: 'Before the octagonal central monument and ascending golden lanterns, carrying hometown pride to Da Nang University of Science and Technology (expected 2027) with relentless dedication.',
    },
  },
];

function chapterFromProgress(progress: number): number {
  if (progress < 0.25) return 0;
  if (progress < 0.52) return 1;
  if (progress < 0.78) return 2;
  return 3;
}

export function QuangTriHeritageSection({ lang }: QuangTriHeritageSectionProps) {
  const trackRef = useRef<ComponentRef<'div'>>(null);
  const stickyRef = useRef<ComponentRef<'div'>>(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [isLookOffset, setIsLookOffset] = useState(false);
  const [gratitudeCount, setGratitudeCount] = useState(spatialStore.citadelGratitudeCount);

  useEffect(() => {
    return spatialStore.subscribe(() => {
      setGratitudeCount(spatialStore.citadelGratitudeCount);
      const hasOffset =
        Math.abs(spatialStore.citadelLookYaw) > 0.03 ||
        Math.abs(spatialStore.citadelLookPitch) > 0.03;
      setIsLookOffset(hasOffset);
    });
  }, []);

  const syncScrollProgress = useCallback(() => {
    const trackEl = trackRef.current;
    const stickyEl = stickyRef.current;
    if (!trackEl || !stickyEl) return;

    const trackRect = trackEl.getBoundingClientRect();
    const stickyHeight = stickyEl.getBoundingClientRect().height || window.innerHeight * 0.78;
    const stickyTopOffset = 80; // Matches sticky top-20
    const scrollableDistance = Math.max(1, trackRect.height - stickyHeight);
    const raw = (stickyTopOffset - trackRect.top) / scrollableDistance;
    const clamped = Math.min(1, Math.max(0, raw));

    spatialStore.setCitadelProgress(clamped);

    const nextPct = Math.round(clamped * 100);
    const nextChapter = chapterFromProgress(clamped);
    setProgressPct((prev) => (prev === nextPct ? prev : nextPct));
    setActiveChapter((prev) => (prev === nextChapter ? prev : nextChapter));
  }, []);

  useEffect(() => {
    let rafId = 0;
    const scheduleSync = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncScrollProgress();
      });
    };

    syncScrollProgress();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
    };
  }, [syncScrollProgress]);

  const jumpToChapter = (chapter: HeritageChapter) => {
    const trackEl = trackRef.current;
    const stickyEl = stickyRef.current;
    if (!trackEl || !stickyEl) return;

    const trackTopDoc = window.scrollY + trackEl.getBoundingClientRect().top;
    const stickyHeight = stickyEl.getBoundingClientRect().height || window.innerHeight * 0.78;
    const stickyTopOffset = 80;
    const scrollableDistance = Math.max(1, trackEl.getBoundingClientRect().height - stickyHeight);
    const targetY = trackTopDoc - stickyTopOffset + chapter.targetProgress * scrollableDistance;

    window.scrollTo({
      top: Math.max(0, targetY),
      behavior: spatialStore.reducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleChapterKey = (ev: KeyboardEvent, chapter: HeritageChapter) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      jumpToChapter(chapter);
    }
  };

  const handleLightLanterns = () => {
    spatialStore.triggerCitadelLanternBurst();
  };

  const handleLightKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      handleLightLanterns();
    }
  };

  const handleResetLook = () => {
    spatialStore.resetCitadelLook();
    setIsLookOffset(false);
  };

  const handleResetKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      handleResetLook();
    }
  };

  const currentChapter = HERITAGE_CHAPTERS[activeChapter] ?? HERITAGE_CHAPTERS[0]!;

  return (
    <section
      id="hometown"
      className="relative mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-8 lg:px-12"
    >
      {/* Editorial Section Intro */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E6DFCE] bg-[#FCFBF7] px-3.5 py-1.5 text-xs font-bold tracking-[0.12em] uppercase text-[#976B1B]">
            <Landmark className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
            <span>
              {lang === 'vi' ? 'QUÊ HƯƠNG & CỘI NGUỒN · 3D TƯƠNG TÁC' : 'HOMETOWN HERITAGE · INTERACTIVE 3D'}
            </span>
          </div>

          <h2 className="section-headline mt-3 font-bold text-[#1C1A17]">
            {lang === 'vi' ? (
              <>
                Bước vào Thành cổ{' '}
                <span className="font-serif-accent gold-gradient-text font-normal">Quảng Trị</span>
              </>
            ) : (
              <>
                Walk Into Quang Tri{' '}
                <span className="font-serif-accent gold-gradient-text font-normal">
                  Ancient Citadel
                </span>
              </>
            )}
          </h2>
        </div>

        <p className="max-w-md text-sm leading-relaxed text-[#666057]">
          {lang === 'vi'
            ? 'Cuộn xuống để bay qua hào nước, xuyên qua vòm Cổng Tiền và tiến thẳng tới Đài Tưởng Niệm trung tâm. Kéo chuột trực tiếp trên mô hình 3D để nhìn xung quanh.'
            : 'Scroll down to glide over the moat, pass straight through the Front Gate archway, and arrive at the Central Memorial. Drag directly on the 3D scene to look around.'}
        </p>
      </div>

      {/* Tall Sticky Scroll Track driving Camera Spline Progress 0 -> 100% */}
      <div ref={trackRef} className="relative mt-8 h-[300vh] sm:h-[330vh]">
        <div
          ref={stickyRef}
          className="sticky top-20 flex h-[calc(100vh-6rem)] min-h-[540px] max-h-[820px] flex-col"
        >
          <div className="relative flex-1">
            {/* Interactive Full-Viewport 3D Citadel Sanctuary */}
            <QuangTriCitadelScene onLookOffsetChange={setIsLookOffset} />

            {/* Top Spatial HUD Overlay */}
            <div className="pointer-events-none absolute top-4 right-4 left-4 flex flex-wrap items-center justify-between gap-2 sm:top-5 sm:right-5 sm:left-5">
              <div className="pointer-events-auto inline-flex items-center gap-3 rounded-full border border-[#E6DFCE] bg-[#FCFBF7]/90 px-4 py-2 text-xs font-bold tracking-[0.08em] uppercase text-[#1C1A17] backdrop-blur-md">
                <span className="inline-block h-2 w-2 rounded-full bg-[#C79738]" aria-hidden="true" />
                <span>{lang === 'vi' ? 'Hành trình vào Thành' : 'Citadel Walkthrough'}</span>
                <span className="font-mono text-[#976B1B]">{progressPct}%</span>
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                {isLookOffset ? (
                  <button
                    type="button"
                    onClick={handleResetLook}
                    onKeyDown={handleResetKey}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#C79738] bg-[#1C1A17] px-4 text-xs font-bold text-[#FCFBF7] shadow-sm transition-colors duration-200 hover:bg-[#2F2A22]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#E5BF60]" aria-hidden="true" />
                    <span>{lang === 'vi' ? 'Đặt lại góc nhìn' : 'Reset View'}</span>
                  </button>
                ) : (
                  <div className="hidden items-center gap-2 rounded-full border border-[#E6DFCE] bg-[#FCFBF7]/88 px-3.5 py-2 text-xs font-normal text-[#666057] backdrop-blur-md sm:inline-flex">
                    <Compass className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
                    <span>
                      {lang === 'vi'
                        ? 'Kéo 3D để nhìn xung quanh · Cuộn để đi vào thành'
                        : 'Drag 3D to look around · Scroll to enter'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom-Left Storytelling Dossier + Bottom-Right Chapter Stepper */}
            <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex flex-col gap-3 sm:right-5 sm:bottom-5 sm:left-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="pointer-events-auto max-w-md rounded-2xl border border-[#E6DFCE] bg-[#FCFBF7]/92 p-4 shadow-[0_18px_48px_-20px_hsl(38_28%_35%_/_0.22)] backdrop-blur-md sm:p-5">
                <div className="flex items-start gap-3">
                  {activeChapter === 0 && (
                    <img
                      src={OWNER_PROFILE.citadelImage}
                      alt={
                        lang === 'vi'
                          ? 'Minh họa Thành cổ Quảng Trị tông trắng và vàng 24K'
                          : 'Quang Tri Ancient Citadel architectural miniature in white and 24K gold'
                      }
                      className="hidden h-16 w-24 shrink-0 rounded-xl border border-[#E6DFCE] object-cover sm:block"
                      loading="lazy"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-[#976B1B]">
                      <Flame className="h-3.5 w-3.5 shrink-0 text-[#C79738]" aria-hidden="true" />
                      <span>
                        {lang === 'vi'
                          ? `CHẶNG ${currentChapter.code} / 04`
                          : `STAGE ${currentChapter.code} / 04`}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display-title text-lg font-bold text-[#1C1A17]">
                      {currentChapter.title[lang]}
                    </h3>
                    <p className="text-xs font-bold text-[#976B1B]">
                      {currentChapter.subtitle[lang]}
                    </p>
                  </div>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-[#666057]">
                  {currentChapter.story[lang]}
                </p>

                {/* Progress Bar & Interactive Hoa Đăng Trigger */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleLightLanterns}
                    onKeyDown={handleLightKey}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#C79738] bg-[#1C1A17] px-4 text-xs font-bold text-[#FCFBF7] transition-colors duration-200 hover:bg-[#312B22]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#E5BF60]" aria-hidden="true" />
                    <span>
                      {lang === 'vi'
                        ? `Thắp Hoa Đăng Tri Ân (${gratitudeCount})`
                        : `Light Gratitude Lanterns (${gratitudeCount})`}
                    </span>
                  </button>

                  <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#ECE6D7]" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#C79738] to-[#ECCB69] transition-[width] duration-150"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* 4 Clickable Chapter Jump Pills */}
              <div
                className="pointer-events-auto flex flex-wrap gap-2 lg:flex-col lg:items-end"
                role="tablist"
                aria-label={lang === 'vi' ? 'Các chặng tham quan Thành cổ' : 'Citadel walkthrough stages'}
              >
                {HERITAGE_CHAPTERS.map((chapter) => {
                  const isActive = chapter.id === activeChapter;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => jumpToChapter(chapter)}
                      onKeyDown={(ev) => handleChapterKey(ev, chapter)}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-xs font-bold backdrop-blur-md transition-colors duration-200 ${
                        isActive
                          ? 'border-[#C79738] bg-[#1C1A17] text-[#FCFBF7]'
                          : 'border-[#E6DFCE] bg-[#FCFBF7]/88 text-[#1C1A17] hover:border-[#C79738]'
                      }`}
                    >
                      <span className={isActive ? 'text-[#E5BF60]' : 'text-[#976B1B]'}>
                        {chapter.code}
                      </span>
                      <span className="hidden sm:inline">{chapter.title[lang]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
