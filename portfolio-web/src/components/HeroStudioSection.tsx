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
      {/* Left-focused editorial layout leaves the right viewport open for the 3D Gold & Crystal Sculpture */}
      <div className="max-w-xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E6DFCE] bg-[#FFFDF8]/90 px-4 py-2 text-xs font-bold tracking-[0.12em] uppercase text-[#976B1B]">
          <Sparkles className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
          <span>
            {lang === 'vi'
              ? 'Software & AI Engineer · ĐH Bách khoa Đà Nẵng'
              : 'Software & AI Engineer · DUT Da Nang'}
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
            ? 'Tôi là Cáp Kim Khánh — kết hợp các hệ thống RAG chuẩn xác, AI Agent tự hành cùng hạ tầng backend doanh nghiệp trên FastAPI, Django, Java Spring Boot và Google Cloud.'
            : 'I am Cap Kim Khanh — bridging production-grounded RAG systems and autonomous AI agents with resilient backends built on FastAPI, Django, Spring Boot, and Cloud.'}
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-4">
          <a href="#projects" className="btn-primary gap-2 text-sm">
            <span>{lang === 'vi' ? 'Khám phá Dự án 3D' : 'Explore 3D Showcase'}</span>
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <a href="#ai-assistant" className="btn-secondary text-sm">
            {lang === 'vi' ? 'Hỏi Trợ lý Hồ sơ AI' : 'Ask Profile AI'}
          </a>
        </div>

        {/* Direct 3D Sculpture Interactive Controls */}
        <div className="mt-10 inline-flex flex-wrap items-center gap-3 rounded-2xl border border-[#E6DFCE] bg-[#FFFDF8]/85 p-2.5 shadow-sm backdrop-blur-md">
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
                  ? 'Thu gọn Lõi 3D'
                  : 'Assemble 3D Core'
                : lang === 'vi'
                  ? 'Bóc tách Lõi 3D'
                  : 'Deconstruct 3D Core'}
            </span>
          </button>

          <span className="inline-flex items-center gap-2 px-3 text-xs text-[#666057]">
            <Move3d className="h-4 w-4 text-[#976B1B]" aria-hidden="true" />
            <span>
              {lang === 'vi'
                ? 'Kéo trên nền trắng để xoay khối Vàng 360°'
                : 'Drag open space to orbit 360° sculpture'}
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
