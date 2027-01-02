import type { FormEvent, KeyboardEvent } from 'react';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, ExternalLink, Mail, Search, Sparkles } from 'lucide-react';
import { Language, OWNER_PROFILE } from '../data/profileData';
import { QUICK_RAG_QUERIES, queryClientRag, RagQueryResult } from '../lib/clientRagEngine';
import { spatialStore } from '../lib/spatialStore';

interface AiSpotlightAndContactSectionProps {
  lang: Language;
  onSelectProjectIndex: (index: number) => void;
}

export function AiSpotlightAndContactSection({
  lang,
  onSelectProjectIndex,
}: AiSpotlightAndContactSectionProps) {
  const [queryText, setQueryText] = useState(QUICK_RAG_QUERIES[0]!.query[lang]);
  const [result, setResult] = useState<RagQueryResult>(() =>
    queryClientRag(QUICK_RAG_QUERIES[0]!.query[lang], lang)
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const matchedChip = QUICK_RAG_QUERIES.find(
      (q) => q.query.vi === queryText || q.query.en === queryText
    );
    if (matchedChip) {
      setQueryText(matchedChip.query[lang]);
    }
  }, [lang, queryText]);

  const runSearch = (text: string) => {
    const res = queryClientRag(text, lang);
    setResult(res);
    onSelectProjectIndex(res.topProjectIndex);
    spatialStore.setActiveProjectIndex(res.topProjectIndex);
    spatialStore.triggerRagSurge();
  };

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    runSearch(queryText);
  };

  const handleChipClick = (text: string) => {
    setQueryText(text);
    runSearch(text);
  };

  const handleChipKey = (ev: KeyboardEvent, text: string) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      handleChipClick(text);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(OWNER_PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      void handleCopyEmail();
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pt-12 pb-20 sm:px-8 lg:px-12">
      {/* Part A: Luminous AI Profile Spotlight */}
      <section id="ai-assistant" className="scroll-mt-24 py-12">
        <div className="luxury-surface max-w-3xl rounded-3xl p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase text-[#976B1B]">
              <Sparkles className="h-4 w-4 text-[#C79738]" aria-hidden="true" />
              <span>{lang === 'vi' ? 'TRỢ LÝ HỒ SƠ AI TRỰC TUYẾN' : 'INSTANT PROFILE AI ASSISTANT'}</span>
            </span>
            <span className="rounded-full bg-[#F4F1EA] px-3 py-1 text-xs font-bold text-[#976B1B]">
              {result.latencyMs} ms · cos={result.topSimilarity.toFixed(2)}
            </span>
          </div>

          <h2 className="section-headline mt-3 font-bold text-[#1C1A17]">
            {lang === 'vi' ? 'Hỏi nhanh về Kinh nghiệm & Dự án' : 'Ask Anything About My Work'}
          </h2>

          <div className="mt-5 flex flex-wrap gap-2">
            {QUICK_RAG_QUERIES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleChipClick(item.query[lang])}
                onKeyDown={(ev) => handleChipKey(ev, item.query[lang])}
                className="min-h-11 rounded-full border border-[#E6DFCE] bg-[#FCFBF7] px-4 py-2 text-left text-xs text-[#1C1A17] transition-colors duration-200 hover:border-[#C79738] hover:text-[#976B1B]"
              >
                {item.query[lang]}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="ai-spotlight-input" className="sr-only">
              {lang === 'vi' ? 'Nhập câu hỏi về hồ sơ Cáp Kim Khánh' : 'Ask a question about Cap Kim Khanh'}
            </label>
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#666057]"
                aria-hidden="true"
              />
              <input
                id="ai-spotlight-input"
                type="text"
                value={queryText}
                onChange={(ev) => setQueryText(ev.target.value)}
                aria-label={
                  lang === 'vi'
                    ? 'Đặt câu hỏi về TRADE RAG, RagDraftingAI, Thành cổ Quảng Trị hoặc Bách khoa Đà Nẵng'
                    : 'Ask about TRADE RAG, RagDraftingAI, Quang Tri, or DUT'
                }
                placeholder={
                  lang === 'vi'
                    ? 'Ví dụ: TRADE RAG, Quảng Trị, Team Lead, 2027...'
                    : 'Try: TRADE RAG, Quang Tri, Team Lead, 2027...'
                }
                className="min-h-12 w-full rounded-full border border-[#E6DFCE] bg-[#FCFBF7] pr-5 pl-11 text-sm text-[#1C1A17] placeholder:text-[#666057]/70 focus:border-[#C79738] focus:outline-none"
              />
            </div>

            <button type="submit" className="btn-primary shrink-0 text-xs">
              {lang === 'vi' ? 'Tìm câu trả lời' : 'Ask AI'}
            </button>
          </form>

          {/* Grounded Answer Pairing Visual Thumbnail + Copy */}
          <div className="mt-7 grid grid-cols-1 items-center gap-5 rounded-2xl border border-[#E6DFCE] bg-[#FCFBF7] p-5 sm:grid-cols-[140px_1fr]">
            <img
              src={result.topImage}
              alt={result.topClusterLabel}
              className="aspect-[16/10] w-full rounded-xl border border-[#E6DFCE] object-cover sm:aspect-square"
            />

            <div>
              <div className="text-xs font-bold tracking-wider uppercase text-[#976B1B]">
                {result.matches[0]!.chunk.title[lang]}
              </div>
              <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[#1C1A17]">
                {result.answer[lang]}
              </p>
              <a
                href={result.matches[0]!.chunk.sourceUrl}
                target={result.matches[0]!.chunk.sourceUrl.startsWith('http') ? '_blank' : undefined}
                rel={
                  result.matches[0]!.chunk.sourceUrl.startsWith('http')
                    ? 'noreferrer noopener'
                    : undefined
                }
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-[#976B1B] hover:underline"
              >
                <span>{result.matches[0]!.chunk.sourceName}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Part B: Credentials & Warm White-Gold Contact Finale */}
      <section id="contact" className="mt-16 scroll-mt-24 border-t border-[#E6DFCE] pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="font-display-title text-xs font-bold tracking-[0.16em] uppercase text-[#976B1B]">
              {lang === 'vi' ? 'LIÊN HỆ & KẾT NỐI' : 'CONNECT & COLLABORATE'}
            </p>
            <h2 className="section-headline mt-3 font-bold text-[#1C1A17]">
              {lang === 'vi' ? (
                <>
                  Sẵn sàng cho những{' '}
                  <span className="font-serif-accent gold-gradient-text font-normal">
                    thử thách AI mới
                  </span>
                </>
              ) : (
                <>
                  Ready for Impactful{' '}
                  <span className="font-serif-accent gold-gradient-text font-normal">
                    AI Engineering
                  </span>
                </>
              )}
            </h2>
            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#666057]">
              {lang === 'vi'
                ? 'Sinh năm 2005 · Quê hương Quảng Trị · Theo học AI Engineer tại Trường Đại học Bách khoa Đà Nẵng (dự kiến tốt nghiệp 2027). Sẵn sàng trao đổi về dự án AI, Backend và DevOps.'
                : 'Born 2005 · From Quang Tri · AI Engineer at DUT Da Nang (graduating 2027). Open to AI, Backend, DevOps, and technical leadership collaboration.'}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href={`mailto:${OWNER_PROFILE.email}`} className="btn-primary gap-2 text-sm">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{OWNER_PROFILE.email}</span>
              </a>

              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                onKeyDown={handleCopyKey}
                aria-label="Copy email capkimkhanh@gmail.com"
                className="btn-secondary gap-2 text-xs"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#976B1B]" aria-hidden="true" />
                    <span>{lang === 'vi' ? 'Đã sao chép' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[#C79738]" aria-hidden="true" />
                    <span>{lang === 'vi' ? 'Sao chép Email' : 'Copy Email'}</span>
                  </>
                )}
              </button>

              <a
                href={OWNER_PROFILE.facebookUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-secondary gap-2 text-xs"
              >
                <span>Facebook</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={OWNER_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-secondary gap-2 text-xs"
              >
                <span>GitHub</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="luxury-surface flex flex-col justify-between rounded-3xl p-6 sm:p-8">
            <div>
              <h3 className="font-display-title text-lg font-bold text-[#1C1A17]">
                {lang === 'vi' ? 'Thông tin Học vấn & Ngôn ngữ' : 'Education & Language Profile'}
              </h3>
              <p className="mt-1 text-sm text-[#666057]">
                {OWNER_PROFILE.university[lang]} ·{' '}
                {lang === 'vi' ? 'Dự kiến tốt nghiệp 2027' : 'Expected 2027'}
              </p>

              <div className="mt-6 space-y-4">
                {OWNER_PROFILE.languages.map((item) => (
                  <div key={item.code}>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#1C1A17]">{item.name[lang]}</span>
                      <span className="text-[#976B1B]">{item.level[lang]}</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F4F1EA]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#ECCB69] to-[#C79738]"
                        style={{ width: `${item.ratio}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DFCE] pt-4 text-xs text-[#666057]">
              <span>© 2027 Cáp Kim Khánh · DUT · Quảng Trị</span>
              <span className="font-bold text-[#976B1B]">
                Certified TOEIC 865 (CEFR C1)
              </span>
            </footer>
          </div>
        </div>
      </section>
    </div>
  );
}
