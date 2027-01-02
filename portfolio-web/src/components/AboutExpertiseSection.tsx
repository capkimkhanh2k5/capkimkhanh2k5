import type { ComponentRef, KeyboardEvent, MouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { ScanEye } from 'lucide-react';
import { Language, OWNER_PROFILE, PERSONAL_PHOTOS } from '../data/profileData';
import { spatialStore } from '../lib/spatialStore';

interface AboutExpertiseSectionProps {
  lang: Language;
}

const CHAPTER_LABELS: { vi: string; en: string }[] = [
  { vi: '01 · Định danh', en: '01 · Identity' },
  { vi: '02 · Khẩu hiệu', en: '02 · Ethos' },
  { vi: '03 · Vai trò', en: '03 · Leadership' },
  { vi: '04 · Mục tiêu 2027', en: '04 · 2027 Vision' },
];

export function AboutExpertiseSection({ lang }: AboutExpertiseSectionProps) {
  const tiltFrameRef = useRef<ComponentRef<'div'>>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(spatialStore.activePhotoIndex);

  useEffect(() => {
    return spatialStore.subscribe(() => {
      setActivePhotoIdx(spatialStore.activePhotoIndex);
    });
  }, []);

  const selectChapter = (idx: number) => {
    setActivePhotoIdx(idx);
    spatialStore.triggerOpticalScan(idx);
  };

  const handlePhotoKey = (ev: KeyboardEvent, idx: number) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      selectChapter(idx);
    }
  };

  const handleDeckMouseMove = (ev: MouseEvent) => {
    const el = tiltFrameRef.current;
    if (!el || spatialStore.reducedMotion) return;
    const rect = el.getBoundingClientRect();
    const nx = (ev.clientX - rect.left) / rect.width - 0.5;
    const ny = (ev.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--tilt-rx', `${(-ny * 8).toFixed(2)}deg`);
    el.style.setProperty('--tilt-ry', `${(nx * 10).toFixed(2)}deg`);
  };

  const handleDeckMouseLeave = () => {
    const el = tiltFrameRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-rx', '0deg');
    el.style.setProperty('--tilt-ry', '0deg');
  };

  const activePhoto = PERSONAL_PHOTOS[activePhotoIdx] ?? PERSONAL_PHOTOS[0]!;

  return (
    <section
      id="about"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-12 lg:py-32"
    >
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left Column (Cols 1-5): Large Double-Bezel Portrait + Optical Scan */}
        <div className="mx-auto w-full max-w-md lg:col-span-5 lg:mx-0">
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
                <div className="relative overflow-hidden rounded-2xl bg-[#F4F1EA]">
                  <img
                    src={activePhoto.src}
                    alt={`Cáp Kim Khánh — ${activePhoto.tag[lang]}`}
                    className={`aspect-[4/5] w-full object-cover transition-all duration-300 ${activePhoto.objectPosition}`}
                  />

                  {/* Subtle Optical Golden Scanline */}
                  <div
                    key={activePhoto.id}
                    aria-hidden="true"
                    className="holo-scan-beam pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-[#ECCB69]/40 to-[#C79738]/75"
                  />

                  {/* Ultra-minimal Bottom-Left Frosted Caption Pill */}
                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full border border-[#E6DFCE] bg-[#FFFDF9]/90 px-3.5 py-1.5 text-[11px] font-bold tracking-wider uppercase text-[#976B1B] backdrop-blur-md">
                    <ScanEye className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
                    <span>
                      {activePhoto.chapterCode} / 04 · {activePhoto.tag[lang]}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Photo Minimalist Filmstrip */}
          <div
            className="mt-4 grid grid-cols-4 gap-2.5"
            role="tablist"
            aria-label={lang === 'vi' ? 'Chọn khung ảnh chân dung' : 'Select portrait chapter'}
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
                  onClick={() => selectChapter(idx)}
                  onKeyDown={(ev) => handlePhotoKey(ev, idx)}
                  className={`min-h-11 overflow-hidden rounded-2xl border p-1 transition-all duration-200 ${
                    isSelected
                      ? 'border-[#C79738] bg-[#FFFDF9] shadow-sm'
                      : 'border-[#E6DFCE] bg-[#FFFDF9]/60 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={photo.src}
                    alt={photo.tag[lang]}
                    className={`aspect-square w-full rounded-xl object-cover ${photo.objectPosition}`}
                    loading="lazy"
                  />
                </button>
              );
            })}
          </div>

          <p className="mt-3 font-mono text-xs leading-relaxed text-[#666057]">
            {activePhoto.aiObservation[lang]}
          </p>
        </div>

        {/* Right Column (Cols 6-12): Editorial Bio — subtle frosted scrim behind text so unfolded 3D rings never collide with typography */}
        <div className="relative lg:col-span-7">
          <div className="max-w-xl rounded-[28px] bg-[#FAF8F3]/78 p-5 backdrop-blur-md sm:p-7 lg:max-w-[34rem]">
            <h2 className="section-headline font-bold text-[#1C1A17]">
              {lang === 'vi' ? (
                <>
                  Cáp Kim Khánh — Kỹ sư AI{' '}
                  <span className="font-serif-accent gold-gradient-text font-normal">
                    kiến tạo giá trị thực
                  </span>
                </>
              ) : (
                <>
                  Cap Kim Khanh — AI Engineer{' '}
                  <span className="font-serif-accent gold-gradient-text font-normal">
                    built for production
                  </span>
                </>
              )}
            </h2>

            {/* Chapter Navigation Pills */}
            <div className="mt-6 flex flex-wrap gap-2">
              {CHAPTER_LABELS.map((item, idx) => {
                const isSelected = idx === activePhotoIdx;
                return (
                  <button
                    key={item.en}
                    type="button"
                    onClick={() => selectChapter(idx)}
                    onKeyDown={(ev) => handlePhotoKey(ev, idx)}
                    className={`min-h-11 rounded-full border px-4 font-display-title text-xs font-bold transition-colors duration-200 ${
                      isSelected
                        ? 'border-[#C79738] bg-[#F7EED8] text-[#1C1A17]'
                        : 'border-[#E6DFCE] bg-[#FFFDF9]/80 text-[#666057] hover:border-[#C79738] hover:text-[#1C1A17]'
                    }`}
                  >
                    {item[lang]}
                  </button>
                );
              })}
            </div>

            <p className="mt-6 max-w-[56ch] text-base leading-relaxed text-[#1C1A17] sm:text-lg">
              {activePhoto.narrative[lang]}
            </p>

            {/* Open Architectural Motto Callout with Pure Left Gold Rule */}
            <blockquote className="mt-7 border-l-2 border-[#C79738] py-1 pl-5">
              <p className="font-serif-accent text-xl leading-snug text-[#1C1A17] sm:text-2xl">
                &ldquo;{OWNER_PROFILE.motto}&rdquo;
              </p>
              <footer className="mt-2 font-mono text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                {lang === 'vi' ? 'KHẨU HIỆU CÁ NHÂN · QUẢNG TRỊ → ĐÀ NẴNG' : 'PERSONAL ETHOS · QUANG TRI → DA NANG'}
              </footer>
            </blockquote>

            {/* Open Hairline Spec Grid (No nested boxes) */}
            <div className="mt-8 grid grid-cols-1 divide-y divide-[#E6DFCE] border-y border-[#E6DFCE] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="py-4 sm:pr-4">
                <div className="font-mono text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                  {lang === 'vi' ? 'SINH 2005 · DUT' : 'BORN 2005 · DUT'}
                </div>
                <div className="mt-1 text-sm font-bold text-[#1C1A17]">
                  {lang === 'vi' ? 'Dự kiến tốt nghiệp 2027' : 'Graduating 2027'}
                </div>
              </div>

              <div className="py-4 sm:px-4">
                <div className="font-mono text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                  {lang === 'vi' ? 'QUÊ QUÁN' : 'HOMETOWN'}
                </div>
                <div className="mt-1 text-sm font-bold text-[#1C1A17]">
                  {lang === 'vi' ? 'Thành cổ Quảng Trị' : 'Quang Tri Citadel'}
                </div>
              </div>

              <div className="py-4 sm:pl-4">
                <div className="font-mono text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                  {lang === 'vi' ? 'NGOẠI NGỮ' : 'LANGUAGE'}
                </div>
                <div className="mt-1 text-sm font-bold text-[#1C1A17]">
                  CEFR C1 · TOEIC 865
                </div>
              </div>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-[#666057]">
              {lang === 'vi'
                ? 'Thấu kính Quang học 3D bên phải tự động xoay hướng và kích hoạt hạt sáng vàng mỗi khi bạn chọn ảnh hoặc kéo xoay nền không gian.'
                : 'The 3D Optical Lens unfolds on the upper right and pulses with golden photon sweeps as you switch portrait chapters or drag the canvas.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
