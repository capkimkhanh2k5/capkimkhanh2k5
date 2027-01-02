import type { KeyboardEvent } from 'react';
import { useState } from 'react';
import { Compass, Flame, Landmark } from 'lucide-react';
import { Language, OWNER_PROFILE } from '../data/profileData';
import { spatialStore } from '../lib/spatialStore';
import { QuangTriCitadelScene } from '../three/QuangTriCitadelScene';

interface QuangTriHeritageSectionProps {
  lang: Language;
}

const CITADEL_VIEWS: {
  id: number;
  label: { vi: string; en: string };
  caption: { vi: string; en: string };
}[] = [
  {
    id: 0,
    label: { vi: 'Toàn cảnh Thành vuông Vauban', en: 'Full Vauban Citadel' },
    caption: {
      vi: 'Tường thành vuông vắn với 4 góc pháo đài nhô ra và hào nước bao quanh.',
      en: 'Authentic square Vauban walls with four projecting diamond bastions and moat.',
    },
  },
  {
    id: 1,
    label: { vi: 'Cổng Thành & Vọng Lâu', en: 'Arched Gates & Watchtowers' },
    caption: {
      vi: 'Bốn cửa Tiền – Hậu – Tả – Hữu vòm cuốn uy nghi với mái cong cổ kính.',
      en: 'Four cardinal arched gates crowned with curved pavilion watchtower roofs.',
    },
  },
  {
    id: 2,
    label: { vi: 'Đài Tưởng Niệm & Hoa Đăng', en: 'Central Monument & Lanterns' },
    caption: {
      vi: 'Đài tâm nhang trung tâm cùng những ánh hoa đăng vàng tri ân bay lên trời cao.',
      en: 'Central memorial spire glowing with ascending golden lanterns of gratitude.',
    },
  },
];

export function QuangTriHeritageSection({ lang }: QuangTriHeritageSectionProps) {
  const [viewIndex, setViewIndex] = useState(0);

  const selectView = (idx: number) => {
    setViewIndex(idx);
    spatialStore.setCitadelViewIndex(idx);
  };

  const handleViewKey = (ev: KeyboardEvent, idx: number) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      selectView(idx);
    }
  };

  const activeView = CITADEL_VIEWS[viewIndex] ?? CITADEL_VIEWS[0]!;

  return (
    <section
      id="hometown"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 lg:px-12"
    >
      <div className="luxury-surface rounded-3xl p-6 sm:p-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.92fr_1.08fr]">
          {/* Heritage Editorial Tribute */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E6DFCE] bg-[#FCFBF7] px-3.5 py-1.5 text-xs font-bold tracking-[0.12em] uppercase text-[#976B1B]">
              <Landmark className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
              <span>{lang === 'vi' ? 'QUÊ HƯƠNG & CỘI NGUỒN' : 'HOMETOWN HERITAGE'}</span>
            </div>

            <h2 className="section-headline mt-4 font-bold text-[#1C1A17]">
              {lang === 'vi' ? (
                <>
                  Thành cổ{' '}
                  <span className="font-serif-accent gold-gradient-text font-normal">
                    Quảng Trị
                  </span>
                </>
              ) : (
                <>
                  Quang Tri{' '}
                  <span className="font-serif-accent gold-gradient-text font-normal">
                    Ancient Citadel
                  </span>
                </>
              )}
            </h2>

            <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[#666057]">
              {lang === 'vi'
                ? 'Sinh ra và lớn lên tại vùng đất Quảng Trị giàu truyền thống kiên cường — biểu tượng Thành cổ bên dòng Thạch Hãn nhắc tôi luôn giữ tinh thần kỷ luật, bền bỉ trước mọi bài toán kỹ thuật khó nhất.'
                : 'Born in historic Quang Tri Province — the enduring symbol of Quang Tri Ancient Citadel teaches me quiet resilience, patience, and unwavering discipline across every complex engineering challenge.'}
            </p>

            {/* Bespoke Artwork Preview Card */}
            <div className="mt-6 flex items-center gap-4 rounded-2xl border border-[#E6DFCE] bg-[#FCFBF7] p-3">
              <img
                src={OWNER_PROFILE.citadelImage}
                alt={
                  lang === 'vi'
                    ? 'Minh họa Thành cổ Quảng Trị tông trắng và vàng 24K'
                    : 'Quang Tri Ancient Citadel architectural miniature in white and 24K gold'
                }
                className="h-20 w-32 shrink-0 rounded-xl border border-[#E6DFCE] object-cover"
                loading="lazy"
              />
              <div className="text-xs leading-relaxed text-[#666057]">
                <div className="flex items-center gap-1.5 font-bold text-[#1C1A17]">
                  <Flame className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
                  <span>{activeView.label[lang]}</span>
                </div>
                <p className="mt-1">{activeView.caption[lang]}</p>
              </div>
            </div>

            {/* Interactive 3D Camera Presets */}
            <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Citadel 3D viewpoints">
              {CITADEL_VIEWS.map((view) => {
                const isSelected = view.id === viewIndex;
                return (
                  <button
                    key={view.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => selectView(view.id)}
                    onKeyDown={(ev) => handleViewKey(ev, view.id)}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-xs font-bold transition-colors duration-200 ${
                      isSelected
                        ? 'border-[#C79738] bg-[#1C1A17] text-[#FCFBF7]'
                        : 'border-[#E6DFCE] bg-[#FCFBF7] text-[#1C1A17] hover:border-[#C79738]'
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
                    <span>{view.label[lang]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive 3D Thành Cổ Quảng Trị Architectural Diorama */}
          <div>
            <QuangTriCitadelScene />
            <p className="mt-3 text-center text-xs text-[#666057]">
              {lang === 'vi'
                ? 'Mô hình 3D Three.js Thành cổ Quảng Trị với 4 góc pháo đài Vauban, hào nước & hoa đăng vàng bay lên'
                : 'Interactive Three.js diorama featuring square Vauban bastions, moat & rising golden lanterns'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
