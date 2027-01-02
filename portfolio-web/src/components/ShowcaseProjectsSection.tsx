import type { KeyboardEvent } from 'react';
import { ExternalLink, Layers, ShieldCheck } from 'lucide-react';
import { Language, PROJECT_CLUSTERS } from '../data/profileData';
import { spatialStore } from '../lib/spatialStore';

interface ShowcaseProjectsSectionProps {
  lang: Language;
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

export function ShowcaseProjectsSection({
  lang,
  activeIndex,
  onSelectIndex,
}: ShowcaseProjectsSectionProps) {
  const activeProject = PROJECT_CLUSTERS[activeIndex] ?? PROJECT_CLUSTERS[0]!;

  const handleSelect = (idx: number) => {
    onSelectIndex(idx);
    spatialStore.setActiveProjectIndex(idx);
  };

  const handleKeySelect = (ev: KeyboardEvent, idx: number) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      handleSelect(idx);
    }
  };

  return (
    <section
      id="projects"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-12"
    >
      <div className="mb-10 max-w-2xl">
        <p className="font-display-title text-xs font-bold tracking-[0.16em] uppercase text-[#976B1B]">
          {lang === 'vi' ? 'BỘ SƯU TẬP 3 DỰ ÁN TRỌNG TÂM' : 'SELECTED FLAGSHIP WORKS'}
        </p>
        <h2 className="section-headline mt-3 font-bold text-[#1C1A17]">
          {lang === 'vi' ? (
            <>
              3 Hệ thống AI Thực tế trên{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">
                Không gian 3D
              </span>
            </>
          ) : (
            <>
              3 Flagship AI Systems in{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">
                3D Gallery
              </span>
            </>
          )}
        </h2>
        <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[#666057]">
          {lang === 'vi'
            ? 'Xếp theo thứ tự trọng tâm: TRADE RAG → RagDraftingAI → DANASEA · PBL6. Ở cả 3 hệ thống, tôi đảm nhận trọn vẹn Team Lead, AI Engineer, Backend và DevOps.'
            : 'Ordered by flagship priority: TRADE RAG → RagDraftingAI → DANASEA · PBL6. Across all 3 systems, I owned Team Lead, AI Engineer, Backend, and DevOps.'}
        </p>
      </div>

      {/* Balanced 3-Project Image Strip: TRADE RAG -> RagDraftingAI -> DANASEA */}
      <div
        className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3"
        role="tablist"
        aria-label="Project showcase gallery"
      >
        {PROJECT_CLUSTERS.map((proj, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={proj.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelect(idx)}
              onKeyDown={(ev) => handleKeySelect(ev, idx)}
              className={`group flex min-h-11 flex-col overflow-hidden rounded-2xl border p-2.5 text-left transition-all duration-200 ${
                isSelected
                  ? 'border-[#C79738] bg-[#FFFDF8] shadow-[0_14px_30px_-10px_hsl(40_56%_45%_/_0.32)]'
                  : 'border-[#E6DFCE] bg-[#F4F1EA]/70 hover:border-[#C79738]/70 hover:bg-[#FFFDF8]'
              }`}
            >
              <div className="overflow-hidden rounded-xl bg-[#F4F1EA]">
                <img
                  src={proj.image}
                  alt={proj.name}
                  className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="mt-3 px-1 pb-1">
                <span className="block text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                  {proj.code} · {proj.category[lang]}
                </span>
                <span className="mt-0.5 block truncate font-display-title text-base font-bold text-[#1C1A17]">
                  {proj.name}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Left-focused Dossier leaving right studio space clear for the 3D Gold Project Monolith */}
      <article className="luxury-surface max-w-3xl rounded-3xl p-6 sm:p-8" role="tabpanel">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[0.95fr_1.05fr]">
          <div className="overflow-hidden rounded-2xl border border-[#E6DFCE] bg-[#F4F1EA] shadow-sm">
            <img
              src={activeProject.image}
              alt={`${activeProject.name} — ${activeProject.category[lang]}`}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F1EA] px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
              <span>{activeProject.roleBadge}</span>
            </div>

            <h3 className="mt-3 font-display-title text-2xl font-bold text-[#1C1A17] sm:text-3xl">
              {activeProject.name}
            </h3>
            <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-[#666057]">
              {activeProject.summary[lang]}
            </p>
            <p className="mt-2 max-w-[55ch] text-xs leading-relaxed text-[#666057]">
              {activeProject.architectureNote[lang]}
            </p>
          </div>
        </div>

        {/* Clean 4-Step Pipeline Flow */}
        <div className="mt-7 rounded-2xl border border-[#E6DFCE] bg-[#FCFBF7] p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase text-[#976B1B]">
            <Layers className="h-4 w-4 text-[#C79738]" aria-hidden="true" />
            <span>{lang === 'vi' ? 'Kiến trúc Xử lý 4 Bước' : '4-Stage Architecture Flow'}</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
            {activeProject.pipeline.map((step) => (
              <div
                key={step.stage}
                className="rounded-xl border border-[#E6DFCE] bg-[#FFFDF8] p-3"
              >
                <div className="text-[11px] font-bold text-[#C79738]">STEP {step.stage}</div>
                <div className="mt-1 text-xs font-bold text-[#1C1A17]">{step.label[lang]}</div>
                <div className="mt-0.5 text-[11px] text-[#666057]">{step.detail}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6DFCE] pt-5">
          <div className="flex flex-wrap gap-2">
            {activeProject.tech.map((item) => (
              <span
                key={item}
                className="rounded-full border border-[#E6DFCE] bg-[#FCFBF7] px-3 py-1 text-xs text-[#1C1A17]"
              >
                {item}
              </span>
            ))}
          </div>

          <a
            href={activeProject.githubUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="btn-primary gap-2 text-xs"
          >
            <span>{lang === 'vi' ? 'Xem Mã nguồn GitHub' : 'View GitHub Repo'}</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </article>
    </section>
  );
}
