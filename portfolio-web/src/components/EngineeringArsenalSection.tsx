import type { KeyboardEvent, MouseEvent } from 'react';
import { useState } from 'react';
import { ArrowRight, Layers, Sparkles, Terminal } from 'lucide-react';
import {
  EXPERTISE_PILLARS,
  Language,
  OWNER_PROFILE,
  TECH_ARSENAL,
  TechArsenalItem,
} from '../data/profileData';

interface EngineeringArsenalSectionProps {
  lang: Language;
}

export function EngineeringArsenalSection({ lang }: EngineeringArsenalSectionProps) {
  const [activePillarIdx, setActivePillarIdx] = useState(0);
  const [inspectedTech, setInspectedTech] = useState<TechArsenalItem | null>(null);

  const activePillar = EXPERTISE_PILLARS[activePillarIdx] ?? EXPERTISE_PILLARS[0]!;

  const handlePillarKey = (ev: KeyboardEvent, idx: number) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      setActivePillarIdx(idx);
    }
  };

  const handleTechKey = (ev: KeyboardEvent, item: TechArsenalItem) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      setInspectedTech(item);
    }
  };

  const handleSlabPointerMove = (ev: MouseEvent) => {
    const el = ev.currentTarget as Element;
    if (!(el instanceof HTMLElement)) return;
    const rect = el.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * 100;
    const y = ((ev.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
    el.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
  };

  return (
    <section
      id="arsenal"
      className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8 lg:px-12"
    >
      {/* Focused Stacked Header */}
      <div className="max-w-2xl">
        <p className="font-display-title text-xs font-bold tracking-[0.16em] uppercase text-[#976B1B]">
          {lang === 'vi' ? 'NĂNG LỰC KỸ THUẬT & HỆ SINH THÁI' : 'ENGINEERING CAPABILITIES & STACK'}
        </p>
        <h2 className="section-headline mt-2 font-bold text-[#1C1A17]">
          {lang === 'vi' ? (
            <>
              Kiến trúc Toàn diện{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">
                Từ Lõi AI đến Cloud
              </span>
            </>
          ) : (
            <>
              Full-Cycle Stack{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">
                From AI to Cloud
              </span>
            </>
          )}
        </h2>
        <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[#666057]">
          {lang === 'vi'
            ? 'Chọn từng trụ cột để xem sơ đồ luồng xử lý thực tế dưới vai trò Team Lead · AI Engineer · Backend · DevOps.'
            : 'Inspect each capability pillar to explore the live system schematic led end-to-end across AI, Backend, and DevOps.'}
        </p>
      </div>

      {/* Interactive 3-Pillar Matrix + Live Schematic Console */}
      <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Left: 3 Kinetic Slabs with Spotlight Follow */}
        <div
          className="flex flex-col gap-3.5 lg:col-span-7"
          role="tablist"
          aria-label={lang === 'vi' ? 'Các trụ cột năng lực' : 'Engineering pillars'}
        >
          {EXPERTISE_PILLARS.map((pillar, idx) => {
            const isSelected = idx === activePillarIdx;
            return (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onMouseMove={handleSlabPointerMove}
                onMouseEnter={() => setActivePillarIdx(idx)}
                onClick={() => setActivePillarIdx(idx)}
                onKeyDown={(ev) => handlePillarKey(ev, idx)}
                style={{
                  backgroundImage: isSelected
                    ? 'radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), hsl(42 64% 48% / 0.22), transparent 60%)'
                    : 'radial-gradient(360px circle at var(--spot-x, 50%) var(--spot-y, 50%), hsl(42 64% 58% / 0.14), transparent 60%)',
                }}
                className={`group relative min-h-11 w-full rounded-3xl border p-5 text-left transition-all duration-200 sm:p-6 ${
                  isSelected
                    ? 'border-[#C79738] bg-[#1C1A17] text-[#FCFBF7] shadow-[0_24px_50px_-20px_hsl(38_35%_20%_/_0.42)]'
                    : 'border-[#E6DFCE] bg-[#FFFDF8] text-[#1C1A17] hover:-translate-y-0.5 hover:border-[#C79738]/75'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full font-display-title text-xs font-bold ${
                        isSelected
                          ? 'bg-[#C79738] text-[#1C1A17]'
                          : 'bg-[#F4F1EA] text-[#976B1B]'
                      }`}
                    >
                      {pillar.number}
                    </span>
                    <span
                      className={`text-[11px] font-bold tracking-[0.12em] uppercase ${
                        isSelected ? 'text-[#ECCB69]' : 'text-[#976B1B]'
                      }`}
                    >
                      {pillar.roleTag[lang]}
                    </span>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold ${
                      isSelected
                        ? 'bg-[#FCFBF7]/10 text-[#ECCB69]'
                        : 'bg-[#F4F1EA] text-[#666057]'
                    }`}
                  >
                    {pillar.metricBadge}
                  </span>
                </div>

                <h3 className="mt-3 font-display-title text-lg font-bold sm:text-xl">
                  {pillar.title[lang]}
                </h3>
                <p
                  className={`mt-1.5 max-w-[60ch] text-sm leading-relaxed ${
                    isSelected ? 'text-[#EAE3D2]' : 'text-[#666057]'
                  }`}
                >
                  {pillar.description[lang]}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {pillar.stack.map((tech) => (
                    <span
                      key={tech}
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        isSelected
                          ? 'border-[#C79738]/45 bg-[#2A2620] text-[#FCFBF7]'
                          : 'border-[#E6DFCE] bg-[#FCFBF7] text-[#1C1A17]'
                      }`}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Live Morphing Architecture Schematic Console */}
        <div
          className="flex flex-col justify-between rounded-3xl border border-[#C79738]/55 bg-[#1C1A17] p-6 text-[#FCFBF7] shadow-[0_28px_64px_-22px_hsl(38_36%_18%_/_0.45)] sm:p-7 lg:col-span-5"
          role="tabpanel"
        >
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-[#FCFBF7]/12 pb-4">
              <div className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase text-[#ECCB69]">
                <Terminal className="h-4 w-4" aria-hidden="true" />
                <span>
                  {lang === 'vi' ? 'SƠ ĐỒ KIẾN TRÚC ĐỘNG' : 'LIVE SYSTEM SCHEMATIC'}
                </span>
              </div>
              <span className="rounded-full border border-[#C79738]/50 bg-[#2A2620] px-3 py-1 font-mono text-[11px] font-bold text-[#ECCB69]">
                PILLAR {activePillar.number}
              </span>
            </div>

            <div className="mt-4">
              <div className="text-xs font-bold tracking-wider uppercase text-[#D6C9AF]">
                {OWNER_PROFILE.rolesSummary}
              </div>
              <h3 className="mt-1 font-display-title text-xl font-bold text-[#FCFBF7]">
                {activePillar.title[lang]}
              </h3>
            </div>

            {/* Animated 4-Node Signal Flow Topology */}
            <div key={activePillar.id} className="mt-6 space-y-3">
              {activePillar.topologyNodes.map((node, nIdx) => (
                <div
                  key={node.step}
                  className="relative flex items-center justify-between gap-3 rounded-2xl border border-[#C79738]/35 bg-[#26221C] px-4 py-3.5 transition-transform duration-300"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#C79738]/60 bg-[#1C1A17] font-mono text-xs font-bold text-[#ECCB69]">
                      {node.step}
                    </span>
                    <div>
                      <div className="font-display-title text-sm font-bold text-[#FCFBF7]">
                        {node.name}
                      </div>
                      <div className="text-xs text-[#C8BEAA]">{node.sub}</div>
                    </div>
                  </div>

                  {nIdx < activePillar.topologyNodes.length - 1 ? (
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#ECCB69]" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-4 w-4 shrink-0 text-[#ECCB69]" aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-[#FCFBF7]/12 bg-[#26221C]/80 px-4 py-3 text-xs text-[#D6C9AF]">
            <span className="inline-flex items-center gap-2 font-bold text-[#ECCB69]">
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'vi' ? 'Triển khai Thực chiến' : 'Production Proven'}</span>
            </span>
            <span className="font-mono text-[#FCFBF7]">
              TRADE RAG · RagDraft · DANASEA
            </span>
          </div>
        </div>
      </div>

      {/* Single Kinetic Inspectable Tech Arsenal Ribbon (Pause on Hover + Project Mapping) */}
      <div className="mt-8 overflow-hidden rounded-3xl border border-[#E6DFCE] bg-[#FFFDF8] p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-bold tracking-[0.12em] uppercase text-[#976B1B]">
            {lang === 'vi' ? 'KHO CÔNG NGHỆ TƯƠNG TÁC (RÊ CHUỘT ĐỂ DỪNG & XEM DỰ ÁN)' : 'INSPECTABLE TECH STACK (HOVER TO PAUSE & TRACE PROJECTS)'}
          </div>

          {inspectedTech ? (
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#C79738] bg-[#1C1A17] px-4 py-1.5 text-xs font-bold text-[#FCFBF7]">
              <span className="text-[#ECCB69]">{inspectedTech.name}</span>
              <span className="text-[#C8BEAA]">— {inspectedTech.domain[lang]} ·</span>
              <span className="text-[#FCFBF7]">{inspectedTech.projects.join(' · ')}</span>
            </div>
          ) : (
            <div className="text-xs text-[#666057]">
              {lang === 'vi'
                ? '18 công nghệ cốt lõi · Đang vận hành song song trong 3 hệ thống'
                : '18 core technologies · Deployed across 3 flagship systems'}
            </div>
          )}
        </div>

        <div className="arsenal-marquee-viewport overflow-hidden">
          <div className="arsenal-marquee-track flex w-max gap-3 py-1">
            {[...TECH_ARSENAL, ...TECH_ARSENAL].map((item, i) => {
              const isHighlighted = inspectedTech?.name === item.name;
              return (
                <button
                  key={`${item.name}-${i}`}
                  type="button"
                  onMouseEnter={() => setInspectedTech(item)}
                  onFocus={() => setInspectedTech(item)}
                  onClick={() => setInspectedTech(item)}
                  onKeyDown={(ev) => handleTechKey(ev, item)}
                  className={`inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full border px-4 text-xs font-bold transition-colors duration-200 ${
                    isHighlighted
                      ? 'border-[#C79738] bg-[#1C1A17] text-[#ECCB69]'
                      : 'border-[#E6DFCE] bg-[#FCFBF7] text-[#1C1A17] hover:border-[#C79738]'
                  }`}
                >
                  <span className="inline-block h-2 w-2 rounded-full bg-[#C79738]" aria-hidden="true" />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
