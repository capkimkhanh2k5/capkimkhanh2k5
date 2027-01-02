import type { KeyboardEvent } from 'react';
import { useEffect, useState } from 'react';
import { ArrowDownRight, Box } from 'lucide-react';
import { Language } from '../data/profileData';
import { spatialStore } from '../lib/spatialStore';

interface HeroStudioSectionProps {
  lang: Language;
}

export function HeroStudioSection({ lang }: HeroStudioSectionProps) {
  const [isDeconstructed, setIsDeconstructed] = useState(spatialStore.isDeconstructed);

  useEffect(() => {
    return spatialStore.subscribe(() => {
      setIsDeconstructed(spatialStore.isDeconstructed);
    });
  }, []);

  const handleToggleExplode = () => {
    spatialStore.toggleDeconstruct();
  };

  const handleExplodeKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      handleToggleExplode();
    }
  };

  return (
    <section
      id="top"
      className="relative mx-auto flex min-h-[calc(100dvh-5.5rem)] max-w-7xl flex-col justify-center px-5 pt-16 pb-14 sm:px-8 lg:px-12"
    >
      {/* Clean Hero Stack (max 4 elements): 1. Pill Badge, 2. 2-Line Display Headline, 3. Concise Subtext, 4. Action Row */}
      <div className="max-w-xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E6DFCE] bg-[#FFFDF9]/90 px-4 py-1.5 font-display-title text-[11px] font-bold tracking-[0.14em] uppercase text-[#976B1B]">
          <span>
            {lang === 'vi'
              ? 'AI ENGINEER · ĐH BÁCH KHOA ĐÀ NẴNG · 2027'
              : 'AI ENGINEER · DUT DA NANG · CLASS OF 2027'}
          </span>
        </div>

        <h1 className="hero-headline mt-6 font-bold text-[#1C1A17]">
          {lang === 'vi' ? (
            <>
              Kiến tạo Hệ thống AI{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">
                Thực chiến
              </span>{' '}
              &amp; Tinh xảo
            </>
          ) : (
            <>
              Engineering AI{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">
                with Precision
              </span>{' '}
              &amp; Scale
            </>
          )}
        </h1>

        <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-[#666057] sm:text-lg">
          {lang === 'vi'
            ? 'Cáp Kim Khánh (2005) — đảm nhận trọn vẹn Team Lead, AI Engineer, Backend & DevOps cho các hệ thống RAG và Tác tử AI tự hành.'
            : 'Cap Kim Khanh (2005) — owning Team Lead, AI Engineering, Backend, and DevOps delivery for grounded RAG and Agentic systems.'}
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3.5">
          <a href="#about" className="btn-primary group gap-3 pr-2.5 text-sm">
            <span>{lang === 'vi' ? 'Khám phá Hồ sơ' : 'Explore Profile'}</span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#1C1A17]/10 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ArrowDownRight className="h-4 w-4 text-[#1C1A17]" aria-hidden="true" />
            </span>
          </a>

          <a href="#projects" className="btn-secondary text-sm">
            {lang === 'vi' ? '3 Dự án Trọng tâm' : 'Flagship Works'}
          </a>

          <button
            type="button"
            onClick={handleToggleExplode}
            onKeyDown={handleExplodeKey}
            aria-pressed={isDeconstructed}
            className={`inline-flex min-h-12 items-center gap-2 rounded-full border px-4 font-display-title text-xs font-bold tracking-wider uppercase transition-colors duration-200 ${
              isDeconstructed
                ? 'border-[#C79738] bg-[#F7EED8] text-[#1C1A17]'
                : 'border-[#E6DFCE] bg-[#FFFDF9]/85 text-[#666057] hover:border-[#C79738] hover:text-[#1C1A17]'
            }`}
          >
            <Box className="h-3.5 w-3.5 text-[#976B1B]" aria-hidden="true" />
            <span>
              {isDeconstructed
                ? lang === 'vi'
                  ? 'Hợp nhất Lõi 3D'
                  : 'Assemble Core'
                : lang === 'vi'
                  ? 'Tách Lõi 3D'
                  : 'Expand 3D Core'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
