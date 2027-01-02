import type { KeyboardEvent } from 'react';
import { useState } from 'react';
import { Cpu, Zap } from 'lucide-react';
import { Language } from '../data/profileData';
import { spatialStore } from '../lib/spatialStore';
import { RagPipelineScene } from '../three/RagPipelineScene';

interface LiveRagPipelineSectionProps {
  lang: Language;
}

const RAG_STAGES: {
  step: string;
  title: { vi: string; en: string };
  desc: { vi: string; en: string };
}[] = [
  {
    step: '01',
    title: { vi: 'Quét Tài liệu (Docs)', en: 'Document Ingestion' },
    desc: {
      vi: 'Thu thập & làm sạch chứng từ ERP, văn bản pháp lý.',
      en: 'Parsing ERP logs & structured legal records.',
    },
  },
  {
    step: '02',
    title: { vi: 'Kho Vector 3D', en: 'Vector Embeddings' },
    desc: {
      vi: 'Nhúng ngữ nghĩa đa chiều & truy xuất Top-K chuẩn xác.',
      en: 'Dense semantic indexing & Top-K similarity search.',
    },
  },
  {
    step: '03',
    title: { vi: 'Lõi AI Agent', en: 'Agentic Reasoning' },
    desc: {
      vi: 'Tổng hợp ngữ cảnh, lập luận đa bước & kiểm chứng.',
      en: 'Multi-step context synthesis & rule verification.',
    },
  },
  {
    step: '04',
    title: { vi: 'Đầu ra Chuẩn hóa', en: 'Grounded Output' },
    desc: {
      vi: 'Phục vụ API tốc độ cao qua FastAPI & Docker.',
      en: 'Low-latency FastAPI response & DevOps delivery.',
    },
  },
];

export function LiveRagPipelineSection({ lang }: LiveRagPipelineSectionProps) {
  const [surgeCount, setSurgeCount] = useState(0);

  const handleSurge = () => {
    setSurgeCount((c) => c + 1);
    spatialStore.triggerRagSurge();
  };

  const handleSurgeKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      handleSurge();
    }
  };

  return (
    <section
      id="rag-engine"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-8 lg:px-12"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] uppercase text-[#976B1B]">
            <Cpu className="h-4 w-4 text-[#C79738]" aria-hidden="true" />
            <span>{lang === 'vi' ? 'HOẠT ẢNH 3D KIẾN TRÚC AI' : 'LIVE 3D AI ARCHITECTURE'}</span>
          </div>
          <h2 className="section-headline mt-2 font-bold text-[#1C1A17]">
            {lang === 'vi' ? (
              <>
                Dòng chảy Dữ liệu{' '}
                <span className="font-serif-accent gold-gradient-text font-normal">
                  RAG &amp; Agent
                </span>{' '}
                3D
              </>
            ) : (
              <>
                Real-Time 3D{' '}
                <span className="font-serif-accent gold-gradient-text font-normal">
                  RAG Pipeline
                </span>
              </>
            )}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleSurge}
          onKeyDown={handleSurgeKey}
          className="btn-primary gap-2 text-xs"
        >
          <Zap className="h-4 w-4" aria-hidden="true" />
          <span>
            {lang === 'vi'
              ? `Kích hoạt Luồng RAG 3D${surgeCount > 0 ? ` (${surgeCount})` : ''}`
              : `Trigger 3D RAG Surge${surgeCount > 0 ? ` (${surgeCount})` : ''}`}
          </span>
        </button>
      </div>

      {/* Live 3D Three.js RAG Data-Flow Canvas */}
      <RagPipelineScene />

      {/* 4 Synchronized Stage Panels beneath the 3D Stations */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {RAG_STAGES.map((item) => (
          <div
            key={item.step}
            className="luxury-surface rounded-2xl p-5"
          >
            <div className="text-xs font-bold tracking-wider uppercase text-[#C79738]">
              STAGE {item.step}
            </div>
            <h3 className="mt-1.5 font-display-title text-base font-bold text-[#1C1A17]">
              {item.title[lang]}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#666057]">
              {item.desc[lang]}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
