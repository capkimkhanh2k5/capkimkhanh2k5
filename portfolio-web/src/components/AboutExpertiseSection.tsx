import type { KeyboardEvent, MouseEvent } from 'react';
import { useState } from 'react';
import { Award, GraduationCap, MapPin, Quote } from 'lucide-react';
import { EXPERTISE_PILLARS, Language, OWNER_PROFILE, PERSONAL_PHOTOS } from '../data/profileData';
import { spatialStore } from '../lib/spatialStore';

interface AboutExpertiseSectionProps {
  lang: Language;
}

export function AboutExpertiseSection({ lang }: AboutExpertiseSectionProps) {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const activePhoto = PERSONAL_PHOTOS[activePhotoIdx] ?? PERSONAL_PHOTOS[0]!;

  const handleSelectPhoto = (idx: number) => {
    setActivePhotoIdx(idx);
    spatialStore.setActivePhotoIndex(idx);
  };

  const handlePhotoKey = (ev: KeyboardEvent, idx: number) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      handleSelectPhoto(idx);
    }
  };

  const handleDeckMouseMove = (ev: MouseEvent) => {
    const rect = ev.currentTarget.getBoundingClientRect();
    const nx = (ev.clientX - rect.left) / rect.width - 0.5;
    const ny = (ev.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 10, ry: nx * 12 });
  };

  const handleDeckMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <section
      id="about"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-12"
    >
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[0.88fr_1.12fr]">
        {/* Left Column: 3D Interactive Floating 4-Photo Personal Deck */}
        <div className="mx-auto w-full max-w-md lg:mx-0">
          <div
            onMouseMove={handleDeckMouseMove}
            onMouseLeave={handleDeckMouseLeave}
            style={{ perspective: '1100px' }}
            className="relative"
          >
            {/* Layered stacked background depth card */}
            <div
              aria-hidden="true"
              className="absolute inset-3 -rotate-3 rounded-3xl border border-[#C79738]/40 bg-[#F4F1EA]"
            />

            <div
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: 'transform 220ms ease-out',
              }}
              className="relative overflow-hidden rounded-3xl border border-[#C79738]/60 bg-[#FFFDF8] p-3 shadow-[0_32px_70px_-24px_hsl(38_26%_35%_/_0.26)]"
            >
              <div className="overflow-hidden rounded-2xl bg-[#F4F1EA]">
                <img
                  src={activePhoto.src}
                  alt={`Cáp Kim Khánh — ${activePhoto.tag[lang]}`}
                  className={`aspect-[3/4] w-full object-cover ${activePhoto.objectPosition}`}
                />
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 px-2 pb-1">
                <span className="rounded-full bg-[#F4F1EA] px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                  {activePhoto.tag[lang]}
                </span>
                <span className="text-xs font-bold text-[#666057]">
                  0{activePhotoIdx + 1} / 0{PERSONAL_PHOTOS.length}
                </span>
              </div>

              <p className="mt-1 px-2 pb-2 text-xs leading-relaxed text-[#666057]">
                {activePhoto.caption[lang]}
              </p>
            </div>
          </div>

          {/* 4-Photo Interactive Selector Strip */}
          <div
            className="mt-5 grid grid-cols-4 gap-2.5"
            role="tablist"
            aria-label="Personal portrait gallery"
          >
            {PERSONAL_PHOTOS.map((photo, idx) => {
              const isSelected = idx === activePhotoIdx;
              return (
                <button
                  key={photo.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={photo.tag[lang]}
                  onClick={() => handleSelectPhoto(idx)}
                  onKeyDown={(ev) => handlePhotoKey(ev, idx)}
                  className={`min-h-11 overflow-hidden rounded-xl border p-1 transition-all duration-200 ${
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
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: About Me Biography, Signature Motto & End-to-End Roles */}
        <div className="luxury-surface rounded-3xl p-6 sm:p-9">
          <p className="font-display-title text-xs font-bold tracking-[0.16em] uppercase text-[#976B1B]">
            {lang === 'vi' ? 'GIỚI THIỆU BẢN THÂN' : 'ABOUT ME'}
          </p>
          <h2 className="section-headline mt-3 font-bold text-[#1C1A17]">
            {lang === 'vi' ? (
              <>
                Cáp Kim Khánh —{' '}
                <span className="font-serif-accent gold-gradient-text font-normal">
                  AI Engineer
                </span>{' '}
                tại Bách khoa Đà Nẵng
              </>
            ) : (
              <>
                Cap Kim Khanh —{' '}
                <span className="font-serif-accent gold-gradient-text font-normal">
                  AI Engineer
                </span>{' '}
                at DUT Da Nang
              </>
            )}
          </h2>

          {/* Signature Motto Callout */}
          <blockquote className="mt-6 rounded-2xl border border-[#C79738]/45 bg-gradient-to-br from-[#FFFDF8] to-[#F6EFE0] p-5">
            <div className="flex items-start gap-3">
              <Quote className="mt-0.5 h-5 w-5 shrink-0 text-[#C79738]" aria-hidden="true" />
              <div>
                <p className="font-serif-accent text-xl leading-snug text-[#1C1A17] sm:text-2xl">
                  &ldquo;{OWNER_PROFILE.motto}&rdquo;
                </p>
                <footer className="mt-2 text-xs font-bold tracking-wider uppercase text-[#976B1B]">
                  {lang === 'vi' ? 'Khẩu hiệu cá nhân' : 'Personal Motto'}
                </footer>
              </div>
            </div>
          </blockquote>

          {/* Identity Quick Facts */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E6DFCE] bg-[#FCFBF7] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'vi' ? 'Sinh 2005 · DUT' : 'Born 2005 · DUT'}</span>
              </div>
              <div className="mt-1 text-sm font-bold text-[#1C1A17]">
                {lang === 'vi' ? 'Dự kiến tốt nghiệp 2027' : 'Graduating 2027'}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E6DFCE] bg-[#FCFBF7] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'vi' ? 'Quê quán' : 'Hometown'}</span>
              </div>
              <div className="mt-1 text-sm font-bold text-[#1C1A17]">
                {lang === 'vi' ? 'Thành cổ Quảng Trị' : 'Quang Tri Citadel'}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E6DFCE] bg-[#FCFBF7] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'vi' ? 'Ngoại ngữ' : 'Language'}</span>
              </div>
              <div className="mt-1 text-sm font-bold text-[#1C1A17]">CEFR C1 · TOEIC 865</div>
            </div>
          </div>

          <p className="mt-6 max-w-[62ch] text-base leading-relaxed text-[#666057]">
            {lang === 'vi'
              ? 'Với nền tảng kỹ sư AI tại Trường Đại học Bách khoa Đà Nẵng và kinh nghiệm điều phối toàn bộ dự án dưới vai trò Team Lead, AI Engineer, Backend & DevOps, tôi tập trung biến các ý tưởng RAG và Tác tử AI tự hành thành hệ thống sản phẩm chạy ổn định ngoài thực tế.'
              : 'Training as an AI Engineer at Da Nang University of Science and Technology (DUT), I lead teams across AI Engineering, Backend architecture, and DevOps — taking RAG pipelines and Autonomous Agents from concept straight into resilient production.'}
          </p>

          <div className="mt-8 divide-y divide-[#E6DFCE] border-y border-[#E6DFCE]">
            {EXPERTISE_PILLARS.map((pillar) => (
              <article key={pillar.id} className="py-5">
                <h3 className="font-display-title text-lg font-bold text-[#1C1A17]">
                  <span className="mr-3 text-sm font-bold text-[#C79738]">{pillar.number}</span>
                  {pillar.title[lang]}
                </h3>
                <p className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-[#666057]">
                  {pillar.description[lang]}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {pillar.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[#E6DFCE] bg-[#FCFBF7] px-3 py-1 text-xs font-normal text-[#1C1A17]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
