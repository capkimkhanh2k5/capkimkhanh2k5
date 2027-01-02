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
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="max-w-2xl">
        <p className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-[#976B1B]">
          {lang === 'vi' ? 'BỘ SƯU TẬP 3 DỰ ÁN TRỌNG TÂM' : 'SELECTED FLAGSHIP SYSTEMS'}
        </p>
        <h2 className="section-headline mt-3 font-bold text-[#1C1A17]">
          {lang === 'vi' ? (
            <>
              3 Hệ thống AI Thực tế{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">
                vận hành toàn trình
              </span>
            </>
          ) : (
            <>
              3 Flagship AI Systems{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">
                shipped end-to-end
              </span>
            </>
          )}
        </h2>
        <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-[#666057]">
          {lang === 'vi'
            ? 'Xếp theo thứ tự trọng tâm: TRADE RAG → RagDraftingAI → DANASEA · PBL6. Ở cả 3 hệ thống, tôi giữ trọn vai trò Team Lead, AI Engineer, Backend và DevOps.'
            : 'Ordered strictly by priority: TRADE RAG → RagDraftingAI → DANASEA · PBL6. Across all three systems, I led AI Engineering, Backend architecture, and DevOps.'}
        </p>
      </div>

      {/* Editorial Split Case-Study Index: 3 Hairline Rows Left + 1 Large Double-Bezel Stage Right (No Duplicate Images) */}
      <div className="mt-12 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: 3 Interactive Case-Study Rows */}
        <div
          className="divide-y divide-[#E6DFCE] border-y border-[#E6DFCE] lg:col-span-6"
          role="tablist"
          aria-label="Flagship project selector"
        >
          {PROJECT_CLUSTERS.map((proj, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <div
                key={proj.id}
                className={`hairline-row px-2 transition-colors sm:px-4 ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#FFFDF9] via-[#F7EFE0]/70 to-transparent'
                    : 'hover:bg-[#FFFDF9]/50'
                }`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(idx)}
                  onKeyDown={(ev) => handleKeySelect(ev, idx)}
                  className="flex min-h-20 w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold text-[#C79738]">{proj.code}</span>
                      <span className="text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                        {proj.category[lang]}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display-title text-xl font-bold text-[#1C1A17] sm:text-2xl">
                      {proj.name}
                    </h3>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold ${
                      isSelected
                        ? 'border-[#C79738] bg-[#F7EED8] text-[#1C1A17]'
                        : 'border-[#E6DFCE] bg-[#FFFDF9] text-[#666057]'
                    }`}
                  >
                    {isSelected ? (lang === 'vi' ? 'Đang chọn' : 'Active') : (lang === 'vi' ? 'Xem' : 'Open')}
                  </span>
                </button>

                {isSelected && (
                  <div className="pb-6">
                    <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
                      <span>{proj.roleBadge}</span>
                    </div>

                    <p className="mt-2.5 max-w-[54ch] text-sm leading-relaxed text-[#1C1A17]">
                      {proj.summary[lang]}
                    </p>
                    <p className="mt-1.5 max-w-[54ch] text-xs leading-relaxed text-[#666057]">
                      {proj.architectureNote[lang]}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {proj.tech.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-[#E6DFCE] bg-[#FFFDF9] px-3 py-1 text-xs font-bold text-[#1C1A17]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5">
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="btn-primary gap-2 text-xs"
                      >
                        <span>{lang === 'vi' ? 'Xem Mã nguồn GitHub' : 'View GitHub Repo'}</span>
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: Single High-Craft Double-Bezel Project Visual + 4-Step Pipeline */}
        <article className="lg:col-span-6" role="tabpanel">
          <div className="double-bezel">
            <div className="double-bezel-inner p-3 sm:p-4">
              <div className="overflow-hidden rounded-2xl bg-[#F4F1EA]">
                <img
                  src={activeProject.image}
                  alt={`${activeProject.name} — ${activeProject.category[lang]}`}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>

              <div className="mt-4 border-t border-[#E6DFCE] pt-4">
                <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold tracking-wider uppercase text-[#976B1B]">
                  <span className="inline-flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#C79738]" aria-hidden="true" />
                    <span>
                      {lang === 'vi' ? 'Kiến trúc Xử lý 4 Bước' : '4-Stage Architecture Flow'}
                    </span>
                  </span>
                  <span>{activeProject.code} / 03</span>
                </div>

                <div className="mt-3 grid grid-cols-2 divide-y divide-[#E6DFCE] border-y border-[#E6DFCE] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                  {activeProject.pipeline.map((step) => (
                    <div key={step.stage} className="px-3 py-3">
                      <div className="font-mono text-[10px] font-bold text-[#C79738]">
                        STEP {step.stage}
                      </div>
                      <div className="mt-1 text-xs font-bold text-[#1C1A17]">
                        {step.label[lang]}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#666057]">{step.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
