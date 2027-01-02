import type { KeyboardEvent } from 'react';
import { useEffect, useState } from 'react';
import { ArrowDownRight, Box, Move3d, Sparkles } from 'lucide-react';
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
      className="relative mx-auto flex min-h-[calc(100vh-76px)] max-w-7xl flex-col justify-center px-5 pt-28 pb-16 sm:px-8 md:pt-14 lg:px-12"
    >
      {/* Left-focused editorial layout leaving the right half open for the 24K Gold & Crystal Sphere */}
      <div className="max-w-xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E6DFCE] bg-[#FFFDF8]/90 px-4 py-2 text-xs font-bold tracking-[0.12em] uppercase text-[#976B1B]">
          <Sparkles className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
          <span>
            {lang === 'vi'
              ? 'AI Engineer · ĐH Bách khoa Đà Nẵng · Khóa 2027'
              : 'AI Engineer · DUT Da Nang · Class of 2027'}
          </span>
        </div>

        <h1 className="hero-headline mt-6 font-bold text-[#1C1A17]">
          {lang === 'vi' ? (
            <>
              Kiến tạo Trí tuệ AI{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">tinh xảo</span>{' '}
              &amp; Bền vững
            </>
          ) : (
            <>
              Architecting AI{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">
                with Precision
              </span>{' '}
              &amp; Craft
            </>
          )}
        </h1>

        <p className="mt-6 max-w-[56ch] text-base leading-relaxed text-[#666057] sm:text-lg">
          {lang === 'vi'
            ? 'Tôi là Cáp Kim Khánh (2005) — đảm nhận trọn vẹn Team Lead, AI Engineer, Backend và DevOps để đưa hệ thống RAG & AI Agents vào vận hành thực tế.'
            : 'I am Cap Kim Khanh (2005) — operating end-to-end as Team Lead, AI Engineer, Backend, and DevOps to ship grounded RAG and Agentic AI systems.'}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a href="#ai-sentinel" className="btn-primary gap-2 text-sm">
            <span>{lang === 'vi' ? 'Đánh thức Trợ lý AI 3D' : 'Awaken 3D AI Sentinel'}</span>
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <a href="#projects" className="btn-secondary text-sm">
            {lang === 'vi' ? 'Xem 3 Dự án Trọng tâm' : 'View 3 Flagship Projects'}
          </a>
        </div>

        {/* Direct 3D Crystal Sphere Interactive Controls */}
        <div className="mt-9 inline-flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#E6DFCE] bg-[#FFFDF8]/88 p-2.5 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={handleToggleExplode}
            onKeyDown={handleExplodeKey}
            aria-pressed={isDeconstructed}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-display-title text-xs font-bold tracking-wider uppercase transition-colors duration-200 ${
              isDeconstructed
                ? 'bg-[#1C1A17] text-[#FCFBF7]'
                : 'bg-[#F4F1EA] text-[#1C1A17] hover:bg-[#E6DFCE]'
            }`}
          >
            <Box className="h-4 w-4 text-[#C79738]" aria-hidden="true" />
            <span>
              {isDeconstructed
                ? lang === 'vi'
                  ? 'Thu gọn Quả cầu 3D'
                  : 'Assemble 3D Sphere'
                : lang === 'vi'
                  ? 'Bóc tách Quả cầu 3D'
                  : 'Deconstruct 3D Sphere'}
            </span>
          </button>

          <span className="inline-flex items-center gap-1.5 px-2.5 text-xs text-[#666057]">
            <Move3d className="h-4 w-4 text-[#976B1B]" aria-hidden="true" />
            <span>
              {lang === 'vi'
                ? 'Kéo để xoay 360° · Cuộn xuống gặp Robot AI'
                : 'Drag to orbit 360° · Scroll down for AI Sentinel'}
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
