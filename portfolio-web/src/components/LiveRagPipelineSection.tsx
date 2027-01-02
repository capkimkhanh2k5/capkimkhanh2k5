import type { FormEvent, KeyboardEvent } from 'react';
import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Search, Sparkles } from 'lucide-react';
import { Language } from '../data/profileData';
import { QUICK_RAG_QUERIES, queryClientRag, RagQueryResult } from '../lib/clientRagEngine';
import { spatialStore } from '../lib/spatialStore';

interface LiveRagPipelineSectionProps {
  lang: Language;
}

const TRACE_STEPS: {
  step: string;
  label: { vi: string; en: string };
}[] = [
  { step: '01', label: { vi: 'Tách Token', en: 'Tokenize' } },
  { step: '02', label: { vi: 'Vector 96 chiều', en: '96d Vector HNSW' } },
  { step: '03', label: { vi: 'Tổng hợp Ngữ cảnh', en: 'Context Synthesis' } },
  { step: '04', label: { vi: 'Dẫn nguồn Xác thực', en: 'Cited Output' } },
];

export function LiveRagPipelineSection({ lang }: LiveRagPipelineSectionProps) {
  const [queryText, setQueryText] = useState(QUICK_RAG_QUERIES[0]!.query[lang]);
  const [result, setResult] = useState<RagQueryResult>(() =>
    queryClientRag(QUICK_RAG_QUERIES[0]!.query[lang], lang)
  );
  const [pulseCount, setPulseCount] = useState(0);

  useEffect(() => {
    const matchedChip = QUICK_RAG_QUERIES.find(
      (q) => q.query.vi === queryText || q.query.en === queryText
    );
    if (matchedChip) {
      const nextText = matchedChip.query[lang];
      setQueryText(nextText);
      setResult(queryClientRag(nextText, lang));
    }
  }, [lang, queryText]);

  const executeQuery = (text: string) => {
    const res = queryClientRag(text, lang);
    setResult(res);
    setPulseCount((c) => c + 1);
    spatialStore.triggerVectorRetrieval(res.topProjectIndex);
  };

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    executeQuery(queryText);
  };

  const handleChipClick = (text: string) => {
    setQueryText(text);
    executeQuery(text);
  };

  const handleChipKey = (ev: KeyboardEvent, text: string) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      handleChipClick(text);
    }
  };

  const primaryMatch = result.matches[0]!;

  return (
    <section
      id="rag-engine"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-12 lg:py-28"
    >
      {/* Mobile/Tablet Open Space for Floating 3D Geodesic Vector Constellation */}
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left (Cols 1-7): Luminous Porcelain & Gold Live RAG Playground */}
        <div className="lg:col-span-7">
          <div className="double-bezel">
            <div className="double-bezel-inner p-6 sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.14em] uppercase text-[#976B1B]">
                  <Sparkles className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
                  <span>
                    {lang === 'vi' ? 'TRUY XUẤT VECTOR RAG TRỰC TIẾP' : 'LIVE CLIENT VECTOR RAG SANDBOX'}
                  </span>
                </span>

                <span className="rounded-full border border-[#E6DFCE] bg-[#FAF8F3] px-3 py-1 font-mono text-[11px] font-bold text-[#976B1B]">
                  96d · {result.latencyMs} ms · cos={result.topSimilarity.toFixed(2)}
                </span>
              </div>

              <h2 className="section-headline mt-3 font-bold text-[#1C1A17]">
                {lang === 'vi' ? (
                  <>
                    Thử nghiệm{' '}
                    <span className="font-serif-accent gold-gradient-text font-normal">
                      Mạng lưới Vector 3D
                    </span>
                  </>
                ) : (
                  <>
                    Query the{' '}
                    <span className="font-serif-accent gold-gradient-text font-normal">
                      3D Vector Lattice
                    </span>
                  </>
                )}
              </h2>

              <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[#666057]">
                {lang === 'vi'
                  ? 'Chọn câu hỏi mẫu hoặc nhập từ khóa — hệ thống nhúng 96 chiều, tìm cụm tương đồng và kích hoạt luồng hạt vàng trực tiếp trên Mạng lưới Vector 3D bên phải.'
                  : 'Select a sample prompt or type a query — the 96-dim engine retrieves nearest context and illuminates the matching semantic cluster inside the floating 3D lattice.'}
              </p>

              {/* Quick Query Presets */}
              <div className="mt-5 flex flex-wrap gap-2">
                {QUICK_RAG_QUERIES.map((item) => {
                  const isCurrent = queryText === item.query[lang];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleChipClick(item.query[lang])}
                      onKeyDown={(ev) => handleChipKey(ev, item.query[lang])}
                      className={`min-h-11 rounded-full border px-4 py-2 text-left text-xs font-bold transition-colors duration-200 ${
                        isCurrent
                          ? 'border-[#C79738] bg-[#F7EED8] text-[#1C1A17]'
                          : 'border-[#E6DFCE] bg-[#FAF8F3] text-[#666057] hover:border-[#C79738] hover:text-[#1C1A17]'
                      }`}
                    >
                      {item.query[lang]}
                    </button>
                  );
                })}
              </div>

              {/* Search Input Form */}
              <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
                <label htmlFor="rag-live-input" className="sr-only">
                  {lang === 'vi'
                    ? 'Nhập câu hỏi kiểm tra hệ thống RAG của Cáp Kim Khánh'
                    : 'Enter a query to run client-side vector RAG retrieval'}
                </label>
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#666057]"
                    aria-hidden="true"
                  />
                  <input
                    id="rag-live-input"
                    type="text"
                    value={queryText}
                    onChange={(ev) => setQueryText(ev.target.value)}
                    aria-label={
                      lang === 'vi'
                        ? 'Câu hỏi truy xuất kiến thức TRADE RAG, RagDraftingAI hoặc DANASEA'
                        : 'Query TRADE RAG, RagDraftingAI, DANASEA, or Cap Kim Khanh profile'
                    }
                    placeholder={
                      lang === 'vi'
                        ? 'Ví dụ: TRADE RAG, RagDraftingAI, Team Lead, 2027...'
                        : 'Try: TRADE RAG, RagDraftingAI, Team Lead, 2027...'
                    }
                    className="min-h-12 w-full rounded-full border border-[#E6DFCE] bg-[#FAF8F3] pr-5 pl-11 text-sm text-[#1C1A17] placeholder:text-[#666057]/75 focus:border-[#C79738] focus:outline-none"
                  />
                </div>

                <button type="submit" className="btn-primary shrink-0 text-xs">
                  {lang === 'vi' ? 'Truy xuất 3D' : 'Retrieve 3D'}
                </button>
              </form>

              {/* Hairline 4-Step Pipeline Execution Trace */}
              <div
                key={pulseCount}
                className="mt-6 grid grid-cols-2 divide-y divide-[#E6DFCE] border-y border-[#E6DFCE] sm:grid-cols-4 sm:divide-x sm:divide-y-0"
              >
                {TRACE_STEPS.map((st, idx) => (
                  <div key={st.step} className="flex items-center justify-between gap-2 px-3 py-3">
                    <div>
                      <div className="font-mono text-[10px] font-bold text-[#C79738]">{st.step}</div>
                      <div className="mt-0.5 text-xs font-bold text-[#1C1A17]">
                        {st.label[lang]}
                      </div>
                    </div>
                    {idx < TRACE_STEPS.length - 1 && (
                      <ArrowRight className="hidden h-3.5 w-3.5 shrink-0 text-[#C79738] sm:block" aria-hidden="true" />
                    )}
                  </div>
                ))}
              </div>

              {/* Grounded Cited Answer */}
              <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-[#E6DFCE] bg-[#FAF8F3] p-5 sm:flex-row sm:items-center">
                <img
                  src={result.topImage}
                  alt={result.topClusterLabel}
                  className="aspect-[16/10] w-full shrink-0 rounded-xl border border-[#E6DFCE] object-cover sm:aspect-square sm:w-28"
                />

                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[11px] font-bold tracking-wider uppercase text-[#976B1B]">
                    {primaryMatch.chunk.title[lang]}
                  </div>
                  <p className="mt-1.5 max-w-[58ch] text-sm leading-relaxed text-[#1C1A17]">
                    {result.answer[lang]}
                  </p>
                  <a
                    href={primaryMatch.chunk.sourceUrl}
                    target={primaryMatch.chunk.sourceUrl.startsWith('http') ? '_blank' : undefined}
                    rel={
                      primaryMatch.chunk.sourceUrl.startsWith('http')
                        ? 'noreferrer noopener'
                        : undefined
                    }
                    className="mt-2.5 inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-bold text-[#976B1B] hover:underline"
                  >
                    <span>{primaryMatch.chunk.sourceName}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right (Cols 8-12): Open Studio Space for Floating 3D Geodesic Vector Constellation */}
        <div className="pointer-events-none flex min-h-[260px] flex-col items-center justify-end pb-4 lg:col-span-5 lg:min-h-[480px]">
          <div className="rounded-full border border-[#E6DFCE] bg-[#FFFDF9]/85 px-4 py-2 text-center font-mono text-[11px] font-normal text-[#666057] backdrop-blur-md">
            {lang === 'vi'
              ? `CLUSTER ĐANG SÁNG: ${result.topClusterLabel} · KÉO NỀN ĐỂ XOAY 3D`
              : `ACTIVE CLUSTER: ${result.topClusterLabel} · DRAG TO ORBIT 3D`}
          </div>
        </div>
      </div>
    </section>
  );
}
