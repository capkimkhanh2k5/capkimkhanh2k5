import type { KeyboardEvent } from 'react';
import { useEffect, useState } from 'react';
import { Activity, Cpu, Eye, RotateCcw, Zap } from 'lucide-react';
import { Language } from '../data/profileData';
import { spatialStore } from '../lib/spatialStore';
import { RagPipelineScene } from '../three/RagPipelineScene';

interface LiveRagPipelineSectionProps {
  lang: Language;
}

interface DomainQueryTrace {
  id: string;
  label: { vi: string; en: string };
  querySample: { vi: string; en: string };
  vectorHit: string;
  agentAction: { vi: string; en: string };
  endpoint: string;
}

const DOMAIN_TRACES: DomainQueryTrace[] = [
  {
    id: 'trace-trade',
    label: { vi: 'TRADE RAG · ERPNext', en: 'TRADE RAG · ERPNext' },
    querySample: {
      vi: 'Truy vấn: "Tồn kho & chứng từ lô hàng Q4 từ ERPNext"',
      en: 'Query: "Retrieve Q4 shipment & inventory records from ERPNext"',
    },
    vectorHit: 'HNSW k=5 · cos 0.94',
    agentAction: {
      vi: 'Đối chiếu hóa đơn & tồn kho ERPNext real-time',
      en: 'Cross-checks live ERPNext stock & trade docs',
    },
    endpoint: 'POST /rag/erp-query · 42ms',
  },
  {
    id: 'trace-legal',
    label: { vi: 'RagDraftingAI · Pháp lý', en: 'RagDraftingAI · Legal' },
    querySample: {
      vi: 'Truy vấn: "Soạn hợp đồng NDA theo quy chuẩn hiện hành"',
      en: 'Query: "Draft NDA contract aligned with statutory clauses"',
    },
    vectorHit: 'HNSW k=6 · cos 0.96',
    agentAction: {
      vi: 'Tác tử ReAct kiểm tra chéo 4 điều khoản bắt buộc',
      en: 'ReAct Agent audits 4 mandatory statutory clauses',
    },
    endpoint: 'POST /agent/draft-legal · 68ms',
  },
  {
    id: 'trace-danasea',
    label: { vi: 'DANASEA · AI Concierge', en: 'DANASEA · AI Concierge' },
    querySample: {
      vi: 'Truy vấn: "Gợi ý lịch trình biển Đà Nẵng + đặt chỗ ACID"',
      en: 'Query: "Plan Da Nang coastal tour & verify booking"',
    },
    vectorHit: 'HNSW k=4 · cos 0.92',
    agentAction: {
      vi: 'AI Agent kết nối Spring Boot Domain kiểm tra chỗ trống',
      en: 'AI Agent calls Spring Boot Clean Core for availability',
    },
    endpoint: 'POST /concierge/route · 38ms',
  },
];

const RAG_STAGES: {
  idx: number;
  step: string;
  metric: string;
  title: { vi: string; en: string };
  desc: { vi: string; en: string };
}[] = [
  {
    idx: 0,
    step: '01',
    metric: '512 tokens · overlap 64',
    title: { vi: 'Quét & Băm Tài liệu', en: 'Document Chunker' },
    desc: {
      vi: 'Thu thập dữ liệu ERPNext, hồ sơ pháp lý và cắt lát theo ranh giới ngữ nghĩa.',
      en: 'Streams ERPNext ledgers and statutory PDFs into overlap-aware semantic chunks.',
    },
  },
  {
    idx: 1,
    step: '02',
    metric: 'HNSW Top-K · cos ≥ 0.92',
    title: { vi: 'Đồ thị Vector 40 Nút', en: 'Geodesic Vector Graph' },
    desc: {
      vi: 'Chiếu chuỗi văn bản vào không gian vector đa chiều và quét lân cận Top-K.',
      en: 'Projects chunks into dense space and retrieves nearest semantic neighbors.',
    },
  },
  {
    idx: 2,
    step: '03',
    metric: 'ReAct · Tool Grounding',
    title: { vi: 'Lõi AI Agent Lập luận', en: 'ReAct Agent Core' },
    desc: {
      vi: 'Tổng hợp ngữ cảnh truy xuất, gọi công cụ kiểm chứng chéo trước khi kết luận.',
      en: 'Synthesizes retrieved context and verifies tool outputs across steps.',
    },
  },
  {
    idx: 3,
    step: '04',
    metric: 'FastAPI · Docker Stream',
    title: { vi: 'Đầu ra API Tốc độ cao', en: 'Production API Stream' },
    desc: {
      vi: 'Trả câu trả lời có dẫn nguồn xác thực qua FastAPI bất đồng bộ & Docker.',
      en: 'Delivers cited, verified JSON/SSE responses via async FastAPI & Docker.',
    },
  },
];

export function LiveRagPipelineSection({ lang }: LiveRagPipelineSectionProps) {
  const [activeTraceIdx, setActiveTraceIdx] = useState(0);
  const [activeStage, setActiveStage] = useState<number>(spatialStore.activeRagStage);

  useEffect(() => {
    return spatialStore.subscribe(() => {
      setActiveStage(spatialStore.activeRagStage);
    });
  }, []);

  const triggerTrace = (idx: number) => {
    setActiveTraceIdx(idx);
    spatialStore.triggerRagSurge();
  };

  const handleTraceKey = (ev: KeyboardEvent, idx: number) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      triggerTrace(idx);
    }
  };

  const toggleStageFocus = (stageIdx: number) => {
    const next = activeStage === stageIdx ? -1 : stageIdx;
    spatialStore.setActiveRagStage(next);
  };

  const handleStageKey = (ev: KeyboardEvent, stageIdx: number) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      toggleStageFocus(stageIdx);
    }
  };

  const handleResetView = () => {
    spatialStore.setActiveRagStage(-1);
    spatialStore.triggerRagSurge();
  };

  const handleResetKey = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      handleResetView();
    }
  };

  const activeTrace = DOMAIN_TRACES[activeTraceIdx] ?? DOMAIN_TRACES[0]!;

  return (
    <section
      id="rag-engine"
      className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8 lg:px-12"
    >
      {/* Header & Live Domain Query Controls */}
      <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] uppercase text-[#976B1B]">
            <Cpu className="h-4 w-4 text-[#C79738]" aria-hidden="true" />
            <span>{lang === 'vi' ? 'LÕI TRUY XUẤT & TÁC TỬ 3D' : 'LIVE 3D NEURAL RAG CONDUIT'}</span>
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
                High-Contrast 3D{' '}
                <span className="font-serif-accent gold-gradient-text font-normal">
                  RAG Reactor
                </span>
              </>
            )}
          </h2>
        </div>

        {/* 3 Live Domain Query Trace Presets + Reset / Surge Button */}
        <div className="flex flex-wrap items-center gap-2">
          {DOMAIN_TRACES.map((trace, idx) => {
            const isSelected = idx === activeTraceIdx;
            return (
              <button
                key={trace.id}
                type="button"
                onClick={() => triggerTrace(idx)}
                onKeyDown={(ev) => handleTraceKey(ev, idx)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-xs font-bold transition-colors duration-200 ${
                  isSelected
                    ? 'border-[#C79738] bg-[#1C1A17] text-[#ECCB69]'
                    : 'border-[#E6DFCE] bg-[#FFFDF8] text-[#1C1A17] hover:border-[#C79738]'
                }`}
              >
                <Zap className="h-3.5 w-3.5 text-[#C79738]" aria-hidden="true" />
                <span>{trace.label[lang]}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleResetView}
            onKeyDown={handleResetKey}
            className="btn-primary gap-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {activeStage >= 0
                ? lang === 'vi'
                  ? 'Toàn cảnh 4 Trạm'
                  : 'Overview 4 Stations'
                : lang === 'vi'
                  ? 'Phát Xung Dữ liệu'
                  : 'Surge Photons'}
            </span>
          </button>
        </div>
      </div>

      {/* Live Execution Telemetry Strip above the 3D Reactor */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C79738]/45 bg-[#1C1A17] px-4 py-3 text-xs text-[#FCFBF7]">
        <div className="flex items-center gap-2.5">
          <Activity className="h-4 w-4 shrink-0 text-[#ECCB69]" aria-hidden="true" />
          <span className="font-bold text-[#ECCB69]">{activeTrace.querySample[lang]}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="rounded-full border border-[#C79738]/45 bg-[#2A2620] px-2.5 py-1 text-[#ECCB69]">
            {activeTrace.vectorHit}
          </span>
          <span className="text-[#EAE3D2]">{activeTrace.agentAction[lang]}</span>
          <span className="rounded-full bg-[#C79738] px-2.5 py-1 font-bold text-[#1C1A17]">
            {activeTrace.endpoint}
          </span>
        </div>
      </div>

      {/* High-Contrast 3D Fiber-Optic Conduit & 4-Station Reactor */}
      <RagPipelineScene />

      {/* 4 Interactive Stage Zoom Selectors beneath the 3D Stations */}
      <div
        className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        role="tablist"
        aria-label={lang === 'vi' ? 'Chọn trạm RAG 3D để phóng to' : 'Zoom onto 3D RAG station'}
      >
        {RAG_STAGES.map((item) => {
          const isZoomed = activeStage === item.idx;
          return (
            <button
              key={item.step}
              type="button"
              role="tab"
              aria-selected={isZoomed}
              onClick={() => toggleStageFocus(item.idx)}
              onKeyDown={(ev) => handleStageKey(ev, item.idx)}
              className={`flex min-h-11 flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-200 ${
                isZoomed
                  ? 'border-[#C79738] bg-[#1C1A17] text-[#FCFBF7] shadow-[0_20px_44px_-18px_hsl(38_35%_20%_/_0.42)]'
                  : 'border-[#E6DFCE] bg-[#FFFDF8] text-[#1C1A17] hover:-translate-y-0.5 hover:border-[#C79738]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold tracking-wider uppercase ${
                      isZoomed ? 'text-[#ECCB69]' : 'text-[#976B1B]'
                    }`}
                  >
                    STATION {item.step}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                      isZoomed
                        ? 'bg-[#C79738] text-[#1C1A17]'
                        : 'bg-[#F4F1EA] text-[#666057]'
                    }`}
                  >
                    <Eye className="h-3 w-3" aria-hidden="true" />
                    <span>{isZoomed ? (lang === 'vi' ? 'Đang soi 3D' : 'Focused') : (lang === 'vi' ? 'Soi trạm 3D' : 'Zoom 3D')}</span>
                  </span>
                </div>
                <h3 className="mt-2 font-display-title text-base font-bold">
                  {item.title[lang]}
                </h3>
                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    isZoomed ? 'text-[#EAE3D2]' : 'text-[#666057]'
                  }`}
                >
                  {item.desc[lang]}
                </p>
              </div>

              <div
                className={`mt-3 border-t pt-2.5 font-mono text-[11px] font-bold ${
                  isZoomed ? 'border-[#FCFBF7]/15 text-[#ECCB69]' : 'border-[#E6DFCE] text-[#976B1B]'
                }`}
              >
                {item.metric}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
