import type { KeyboardEvent } from 'react';
import { useState } from 'react';
import { Check, Copy, ExternalLink, Mail } from 'lucide-react';
import { Language, OWNER_PROFILE } from '../data/profileData';

interface AiSpotlightAndContactSectionProps {
  lang: Language;
  onSelectProjectIndex?: (index: number) => void;
}

export function AiSpotlightAndContactSection({ lang }: AiSpotlightAndContactSectionProps) {
  const [copied, setCopied] = useState(false);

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
    <div className="mx-auto max-w-7xl px-5 pt-12 pb-24 sm:px-8 lg:px-12 lg:pb-32">
      <section id="contact" className="scroll-mt-24 border-t border-[#E6DFCE] pt-20">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left: Minimalist Editorial Contact Invitation */}
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] font-bold tracking-[0.18em] uppercase text-[#976B1B]">
              {lang === 'vi' ? 'LIÊN HỆ & KẾT NỐI' : 'CONNECT & COLLABORATE'}
            </p>
            <h2 className="section-headline mt-3 font-bold text-[#1C1A17]">
              {lang === 'vi' ? (
                <>
                  Sẵn sàng đồng hành cùng{' '}
                  <span className="font-serif-accent gold-gradient-text font-normal">
                    các bài toán AI thực tế
                  </span>
                </>
              ) : (
                <>
                  Open for Impactful{' '}
                  <span className="font-serif-accent gold-gradient-text font-normal">
                    AI Engineering
                  </span>
                </>
              )}
            </h2>

            <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#666057]">
              {lang === 'vi'
                ? 'Sinh năm 2005 · Quê quán Quảng Trị · Software & AI Engineer tại Trường Đại học Bách khoa Đà Nẵng (dự kiến tốt nghiệp 2027). Kết nối trực tiếp qua Email, GitHub hoặc Facebook.'
                : 'Born 2005 · From Quang Tri, Vietnam · Software & AI Engineer at DUT Da Nang (graduating 2027). Reach out directly via Email, GitHub, or Facebook.'}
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
                href={OWNER_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-secondary gap-2 text-xs"
              >
                <span>GitHub</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={OWNER_PROFILE.facebookUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-secondary gap-2 text-xs"
              >
                <span>Facebook</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right: Clean Hairline Education & Language Credentials */}
          <div className="lg:col-span-5">
            <div className="border-t border-[#E6DFCE] pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
              <h3 className="font-display-title text-lg font-bold text-[#1C1A17]">
                {lang === 'vi' ? 'Học vấn & Ngôn ngữ' : 'Education & Language'}
              </h3>
              <p className="mt-1 text-sm text-[#666057]">
                {OWNER_PROFILE.university[lang]} ·{' '}
                {lang === 'vi' ? 'Dự kiến tốt nghiệp 2027' : 'Expected 2027'}
              </p>

              <div className="mt-6 space-y-5 border-y border-[#E6DFCE] py-6">
                {OWNER_PROFILE.languages.map((item) => (
                  <div key={item.code}>
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#1C1A17]">{item.name[lang]}</span>
                      <span className="font-mono text-[#976B1B]">{item.level[lang]}</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE9DA]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#ECCB69] to-[#C79738]"
                        style={{ width: `${item.ratio}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#666057]">
                <span>© 2027 Cáp Kim Khánh · DUT · Quảng Trị</span>
                <span className="font-mono font-bold text-[#976B1B]">TOEIC 865 · CEFR C1</span>
              </footer>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
