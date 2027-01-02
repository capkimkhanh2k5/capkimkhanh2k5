import type { KeyboardEvent } from 'react';
import { useEffect, useState } from 'react';
import { Box, Eye, Radar } from 'lucide-react';
import { Language } from '../data/profileData';
import { AiSentinelMode, spatialStore } from '../lib/spatialStore';

interface AiSentinelStageSectionProps {
  lang: Language;
}

const MODE_OPTIONS: {
  id: AiSentinelMode;
  label: { vi: string; en: string };
  detail: { vi: string; en: string };
}[] = [
  {
    id: 'perceive',
    label: { vi: 'Nhận thức Ánh nhìn', en: 'Optical Tracking' },
    detail: {
      vi: 'Hai vòng mống mắt vàng cơ khí và đầu Robot bám theo con trỏ chuột mượt mà theo thời gian thực.',
      en: 'Horological golden iris rings and cranial visor smoothly track your pointer across the viewport.',
    },
  },
  {
    id: 'scan',
    label: { vi: 'Quét Xung Neural & Chào', en: 'Neural Scan & Wave' },
    detail: {
      vi: 'Kích hoạt vòng vương miện Fresnel tăng tốc, vẫy tay cơ khí và phát hai đợt sóng quét neural vàng.',
      en: 'Accelerates the Fresnel holographic crown rings, waves its articulated arm, and emits dual neural waves.',
    },
  },
  {
    id: 'explode',
    label: { vi: 'Bóc tách Vi kiến trúc', en: 'Explode Architecture' },
    detail: {
      vi: 'Tách rời lớp giáp gốm sứ, tay khớp cầu vàng và trái tim tinh thể pha lê để quan sát lõi AI bên trong.',
      en: 'Separates ceramic armor shells, gyro-jointed arms, and the diamond tensor heart to inspect the internal core.',
    },
  },
];

export function AiSentinelStageSection({ lang }: AiSentinelStageSectionProps) {
  const [aiMode, setAiMode] = useState<AiSentinelMode>(spatialStore.aiMode);

  useEffect(() => {
    return spatialStore.subscribe(() => {
      setAiMode(spatialStore.aiMode);
    });
  }, []);

  const handleSelectMode = (mode: AiSentinelMode) => {
    spatialStore.setAiMode(mode);
  };

  const handleModeKey = (ev: KeyboardEvent, mode: AiSentinelMode) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      handleSelectMode(mode);
    }
  };

  const activeInfo = MODE_OPTIONS.find((m) => m.id === aiMode) ?? MODE_OPTIONS[0]!;

  return (
    <section
      id="ai-sentinel"
      className="relative mx-auto flex min-h-[82vh] max-w-7xl scroll-mt-20 flex-col justify-center px-5 py-20 sm:px-8 lg:px-12"
    >
      {/* Left column leaves the right ~58% open so the precision 3D AI Sentinel emerges unobstructed */}
      <div className="luxury-surface max-w-lg rounded-3xl p-6 sm:p-9">
        <p className="font-display-title text-xs font-bold tracking-[0.16em] uppercase text-[#976B1B]">
          {lang === 'vi' ? 'TRỢ LÝ AI TƯƠNG TÁC 3D' : 'INTERACTIVE 3D AI SENTINEL'}
        </p>

        <h2 className="section-headline mt-3 font-bold text-[#1C1A17]">
          {lang === 'vi' ? (
            <>
              Từ Lõi Pha lê đến{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">
                Thực thể AI
              </span>
            </>
          ) : (
            <>
              From Crystal Core to{' '}
              <span className="font-serif-accent gold-gradient-text font-normal">
                AI Sentinel
              </span>
            </>
          )}
        </h2>

        <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-[#666057] sm:text-base">
          {lang === 'vi'
            ? 'Khi cuộn xuống, quả cầu pha lê mở khóa để đánh thức AI Sentinel chế tác từ gốm sứ trắng, vàng 24K và vòng năng lượng Fresnel GLSL tinh xảo.'
            : 'Scrolling down unfolds the optical sphere into a precision-machined AI Sentinel crafted in white porcelain, 24K gold, and GLSL Fresnel scanline halos.'}
        </p>

        {/* 3 Interactive AI Mode Buttons */}
        <div className="mt-6 flex flex-col gap-2.5" role="tablist" aria-label="AI Sentinel interaction modes">
          {MODE_OPTIONS.map((option) => {
            const isSelected = option.id === aiMode;
            const Icon = option.id === 'perceive' ? Eye : option.id === 'scan' ? Radar : Box;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectMode(option.id)}
                onKeyDown={(ev) => handleModeKey(ev, option.id)}
                className={`flex min-h-12 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-200 ${
                  isSelected
                    ? 'border-[#C79738] bg-[#1C1A17] text-[#FCFBF7] shadow-md'
                    : 'border-[#E6DFCE] bg-[#FCFBF7] text-[#1C1A17] hover:border-[#C79738]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 text-[#ECCB69]" aria-hidden="true" />
                <span className="font-display-title text-sm font-bold">
                  {option.label[lang]}
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-5 rounded-2xl border border-[#E6DFCE] bg-[#FCFBF7] p-4 text-xs leading-relaxed text-[#666057]">
          {activeInfo.detail[lang]}
        </p>
      </div>
    </section>
  );
}
