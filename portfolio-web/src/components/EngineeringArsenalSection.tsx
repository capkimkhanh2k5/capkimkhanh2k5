import type { KeyboardEvent } from 'react';
import { useState } from 'react';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import {
  EXPERTISE_PILLARS,
  Language,
  TECH_ARSENAL,
  TechArsenalItem,
} from '../data/profileData';

interface EngineeringArsenalSectionProps {
  lang: Language;
}

const TECH_GROUPS: {
  code: string;
  label: { vi: string; en: string };
  names: string[];
}[] = [
  {
    code: '01',
    label: { vi: 'AI & Truy xuất Vector', en: 'AI & Semantic Retrieval' },
    names: ['Python', 'PyTorch', 'TensorFlow', 'RAG Architecture', 'AI Agents'],
  },
  {
    code: '02',
    label: { vi: 'Backend & Không gian Web', en: 'Backend & Spatial Web' },
    names: ['FastAPI', 'Java Spring Boot', 'Django', 'TypeScript', 'React & Next.js', 'Three.js / WebGL'],
  },
  {
    code: '03',
    label: { vi: 'Dữ liệu & Cloud DevOps', en: 'Multi-DB & Cloud DevOps' },
    names: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Docker', 'Google Cloud (GCP)', 'Nginx & GitHub CI'],
  },
];

const TECH_MAP = new Map<string, TechArsenalItem>(
  TECH_ARSENAL.map((item) => [item.name, item])
);

export function EngineeringArsenalSection({ lang }: EngineeringArsenalSectionProps) {
  const [activePillarIdx, setActivePillarIdx] = useState(0);
  const [hoveredTech, setHoveredTech] = useState<TechArsenalItem | null>(null);

  const handlePillarKey = (ev: KeyboardEvent, idx: number) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      setActivePillarIdx(idx);
    }
  };

  const handleTechKey = (ev: KeyboardEvent, item: TechArsenalItem) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      setHoveredTech(item);
    }
  };

  return (
    <section
      id="arsenal"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-12 lg:py-28"
    >
      {/* Clean Stacked Header */}
      <div className="max-w-2xl">
        <p className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-[#976B1B]">
          {lang === 'vi' ? 'NĂNG LỰC KIẾN TRÚC HỆ THỐNG' : 'SYSTEMS ARCHITECTURE MATRIX'}
        </p>
        <h2 className="section-headline mt-3 font-bold text-[#1C1A17]">
          {lang === 'vi' ? (
            <>
              Năng lực &amp; Hệ sinh thái{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">
                Từ Lõi AI đến Cloud
              </span>
            </>
          ) : (
            <>
              Engineering Craft{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">
                From AI Core to Cloud
              </span>
            </>
          )}
        </h2>
      </div>

      {/* Linear / Dennis Snellenberg Open Hairline Capability Accordion Rows */}
      <div className="mt-12 divide-y divide-[#E6DFCE] border-y border-[#E6DFCE]">
        {EXPERTISE_PILLARS.map((pillar, idx) => {
          const isOpen = idx === activePillarIdx;
          return (
            <div
              key={pillar.id}
              onMouseEnter={() => setActivePillarIdx(idx)}
              className={`hairline-row px-2 transition-colors sm:px-5 ${
                isOpen
                  ? 'bg-gradient-to-r from-[#FFFDF9] via-[#F7EFE0]/70 to-transparent'
                  : 'bg-transparent hover:bg-[#FFFDF9]/50'
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setActivePillarIdx(idx)}
                onKeyDown={(ev) => handlePillarKey(ev, idx)}
                className="flex min-h-20 w-full items-center justify-between gap-4 py-6 text-left"
              >
                <div className="flex flex-wrap items-baseline gap-4 sm:gap-6">
                  <span className="font-mono text-xs font-bold tracking-wider text-[#C79738]">
                    {pillar.number}
                  </span>
                  <h3 className="font-display-title text-xl font-bold text-[#1C1A17] sm:text-2xl lg:text-3xl">
                    {pillar.title[lang]}
                  </h3>
                </div>

                <div className="flex shrink-0 items-center gap-4">
                  <span className="hidden font-mono text-[11px] font-bold tracking-wider uppercase text-[#976B1B] md:inline">
                    {pillar.roleTag[lang]}
                  </span>
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                      isOpen
                        ? 'border-[#C79738] bg-[#F7EED8] text-[#1C1A17]'
                        : 'border-[#E6DFCE] bg-[#FFFDF9] text-[#666057]'
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </div>
              </button>

              {/* Smooth CSS Grid Expandable Blueprint */}
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isOpen ? 'grid-rows-[1fr] opacity-100 pb-7' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="grid grid-cols-1 items-center gap-6 pt-1 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                      <p className="max-w-[54ch] text-sm leading-relaxed text-[#666057] sm:text-base">
                        {pillar.description[lang]}
                      </p>
                      <div className="mt-4 inline-flex items-center gap-2 font-mono text-xs font-bold text-[#976B1B]">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#C79738]" aria-hidden="true" />
                        <span>{pillar.metricBadge}</span>
                      </div>
                    </div>

                    {/* Fine-Line Porcelain & 24K Gold 4-Node Topology Diagram */}
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-7 xl:grid-cols-4">
                      {pillar.topologyNodes.map((node, nIdx) => (
                        <div
                          key={node.step}
                          className="relative flex flex-col justify-between rounded-2xl border border-[#C79738]/40 bg-[#FFFDF9] p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold text-[#C79738]">
                              {node.step}
                            </span>
                            {nIdx < pillar.topologyNodes.length - 1 && (
                              <ArrowRight className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
                            )}
                          </div>
                          <div className="mt-2 font-display-title text-xs font-bold text-[#1C1A17]">
                            {node.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#666057]">{node.sub}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 3-Column Open Architectural Tech Matrix (Hover highlights flagship project trace) */}
      <div className="mt-14">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono text-xs font-bold tracking-[0.14em] uppercase text-[#976B1B]">
            {lang === 'vi'
              ? 'BẢN ĐỒ CÔNG NGHỆ CỐT LÕI (RÊ CHUỘT ĐỂ XEM DỰ ÁN ÁP DỤNG)'
              : 'CORE TECHNICAL STACK (HOVER TO TRACE PRODUCTION PROJECTS)'}
          </div>

          <div className="min-h-8 text-xs font-bold text-[#1C1A17]">
            {hoveredTech ? (
              <span className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#C79738] bg-[#FFFDF9] px-4 py-1.5">
                <span className="text-[#976B1B]">{hoveredTech.name}</span>
                <span className="text-[#666057]">· {hoveredTech.domain[lang]} ·</span>
                <span>{hoveredTech.projects.join(' · ')}</span>
              </span>
            ) : (
              <span className="font-normal text-[#666057]">
                {lang === 'vi'
                  ? '18 công nghệ vận hành thực tế trên TRADE RAG, RagDraftingAI & DANASEA'
                  : '18 production technologies across TRADE RAG, RagDraftingAI & DANASEA'}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 border-t border-[#E6DFCE] pt-8 md:grid-cols-3">
          {TECH_GROUPS.map((group) => (
            <div key={group.code}>
              <div className="flex items-center gap-2 font-mono text-xs font-bold tracking-wider uppercase text-[#976B1B]">
                <span className="text-[#C79738]">{group.code} /</span>
                <span>{group.label[lang]}</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {group.names.map((name) => {
                  const techItem = TECH_MAP.get(name);
                  if (!techItem) return null;
                  const isActive = hoveredTech?.name === techItem.name;
                  return (
                    <button
                      key={techItem.name}
                      type="button"
                      onMouseEnter={() => setHoveredTech(techItem)}
                      onFocus={() => setHoveredTech(techItem)}
                      onClick={() => setHoveredTech(techItem)}
                      onKeyDown={(ev) => handleTechKey(ev, techItem)}
                      className={`min-h-11 rounded-full border px-4 text-xs font-bold transition-colors duration-200 ${
                        isActive
                          ? 'border-[#C79738] bg-[#F7EED8] text-[#1C1A17]'
                          : 'border-[#E6DFCE] bg-[#FFFDF9]/85 text-[#1C1A17] hover:border-[#C79738]'
                      }`}
                    >
                      {techItem.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
