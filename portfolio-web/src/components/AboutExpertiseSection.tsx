import { Award, GraduationCap } from 'lucide-react';
import { EXPERTISE_PILLARS, Language, OWNER_PROFILE } from '../data/profileData';

interface AboutExpertiseSectionProps {
  lang: Language;
}

export function AboutExpertiseSection({ lang }: AboutExpertiseSectionProps) {
  return (
    <section
      id="about"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 lg:px-12"
    >
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Studio Visual Frame with 24K Gold Hairline */}
        <div className="relative mx-auto w-full max-w-md lg:mx-0">
          <div className="overflow-hidden rounded-3xl border border-[#E6DFCE] bg-[#FFFDF8] p-3 shadow-[0_30px_70px_-24px_hsl(38_26%_40%_/_0.22)]">
            <img
              src={OWNER_PROFILE.heroImage}
              alt={
                lang === 'vi'
                  ? 'Tác phẩm điêu khắc lõi AI vàng 24K và pha lê quang học trên bệ đá trắng'
                  : 'Luxury 24K gold and crystal AI core sculpture on alabaster plinth'
              }
              className="aspect-[3/4] w-full rounded-2xl object-cover"
              loading="lazy"
            />
          </div>

          <div className="luxury-surface mt-4 flex items-center justify-between gap-4 rounded-2xl px-5 py-4 sm:mx-4 sm:-mt-8 sm:relative sm:z-10">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-5 w-5 text-[#976B1B]" aria-hidden="true" />
              <div className="text-xs">
                <div className="font-bold text-[#1C1A17]">{OWNER_PROFILE.university[lang]}</div>
                <div className="text-[#666057]">{OWNER_PROFILE.location[lang]}</div>
              </div>
            </div>
            <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F4F1EA] px-3 py-1.5 text-xs font-bold text-[#976B1B]">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>TOEIC 865 · C1</span>
            </div>
          </div>
        </div>

        {/* Clean Editorial Capabilities (Right) */}
        <div className="luxury-surface rounded-3xl p-6 sm:p-8">
          <p className="font-display-title text-xs font-bold tracking-[0.16em] uppercase text-[#976B1B]">
            {lang === 'vi' ? 'NĂNG LỰC CHUYÊN MÔN' : 'CORE ENGINEERING CRAFT'}
          </p>
          <h2 className="section-headline mt-3 font-bold text-[#1C1A17]">
            {lang === 'vi' ? (
              <>
                Từ Mô hình AI tới{' '}
                <span className="font-serif-accent gold-gradient-text font-normal">
                  Hệ thống Thực chiến
                </span>
              </>
            ) : (
              <>
                From Research Models to{' '}
                <span className="font-serif-accent gold-gradient-text font-normal">
                  Production Scale
                </span>
              </>
            )}
          </h2>

          <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[#666057]">
            {lang === 'vi'
              ? 'Tôi xây dựng trọn vẹn vòng đời sản phẩm AI: từ mô hình PyTorch/TensorFlow, thiết kế RAG & Agent thông minh đến kiến trúc Clean Architecture trên Spring Boot, Django và FastAPI.'
              : 'I own the full AI engineering lifecycle — spanning PyTorch/TensorFlow intelligence, RAG retrieval orchestration, and clean enterprise APIs in Spring Boot, Django, and FastAPI.'}
          </p>

          <div className="mt-10 divide-y divide-[#E6DFCE] border-y border-[#E6DFCE]">
            {EXPERTISE_PILLARS.map((pillar) => (
              <article key={pillar.id} className="py-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display-title text-xl font-bold text-[#1C1A17]">
                    <span className="mr-3 text-sm font-bold text-[#C79738]">{pillar.number}</span>
                    {pillar.title[lang]}
                  </h3>
                </div>
                <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[#666057]">
                  {pillar.description[lang]}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {pillar.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[#E6DFCE] bg-[#FFFDF8] px-3 py-1 text-xs font-normal text-[#1C1A17]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
