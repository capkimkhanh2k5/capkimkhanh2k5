import type { KeyboardEvent } from 'react';
import { useEffect, useState } from 'react';
import { ArrowDownRight, Bot, Box, Move3d, Sparkles } from 'lucide-react';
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

  const handleRobotWave = () => {
    spatialStore.triggerRobotWave();
  };

  const handleExplodeKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      handleToggleExplode();
    }
  };

  const handleWaveKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      handleRobotWave();
    }
  };

  return (
    <section
      id="top"
      className="relative mx-auto flex min-h-[calc(100vh-76px)] max-w-7xl flex-col justify-center px-5 pt-28 pb-16 sm:px-8 md:pt-14 lg:px-12"
    >
      {/* Left-focused editorial layout leaving the right half open for the 3D AI Companion Robot */}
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
          <a href="#rag-engine" className="btn-primary gap-2 text-sm">
            <span>{lang === 'vi' ? 'Xem Luồng RAG 3D' : 'Explore Live 3D RAG'}</span>
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <a href="#about" className="btn-secondary text-sm">
            {lang === 'vi' ? 'Giới thiệu Bản thân' : 'About Me'}
          </a>
        </div>

        {/* Direct 3D AI Robot Interactive Controls */}
        <div className="mt-9 flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#E6DFCE] bg-[#FFFDF8]/88 p-2.5 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={handleRobotWave}
            onKeyDown={handleWaveKey}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#ECCB69] to-[#C79738] px-4 font-display-title text-xs font-bold tracking-wider uppercase text-[#1C1A17] transition-transform duration-150 hover:-translate-y-0.5"
          >
            <Bot className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'vi' ? 'Robot Chào & Quét AI' : 'Wave & AI Scan'}</span>
          </button>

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
                  ? 'Thu gọn Robot 3D'
                  : 'Assemble 3D Robot'
                : lang === 'vi'
                  ? 'Bóc tách Robot 3D'
                  : 'Deconstruct 3D Robot'}
            </span>
          </button>

          <span className="inline-flex items-center gap-1.5 px-2.5 text-xs text-[#666057]">
            <Move3d className="h-4 w-4 text-[#976B1B]" aria-hidden="true" />
            <span>
              {lang === 'vi'
                ? 'Di chuột để Robot nhìn theo & kéo để xoay 360°'
                : 'Move cursor for eye-tracking · Drag to orbit 360°'}
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
