import { Language, OWNER_PROFILE, PROJECT_CLUSTERS } from '../data/profileData';

const VECTOR_DIM = 96;
const CONCEPT_DIMS = 32;

export interface KnowledgeChunk {
  id: string;
  projectIndex: number;
  clusterId: string;
  clusterLabel: string;
  image: string;
  sourceName: string;
  sourceUrl: string;
  keywords: string[];
  title: { vi: string; en: string };
  content: { vi: string; en: string };
}

export interface RetrievedChunk {
  chunk: KnowledgeChunk;
  similarity: number;
}

export interface RagQueryResult {
  query: string;
  latencyMs: number;
  answer: { vi: string; en: string };
  topProjectIndex: number;
  topClusterId: string;
  topClusterLabel: string;
  topImage: string;
  topSimilarity: number;
  matches: RetrievedChunk[];
}

const CONCEPT_GROUPS: string[][] = [
  ['rag', 'retrieval', 'vector', 'embedding', 'semantic', 'chunk', 'truy', 'xuat', 'ngu', 'nghia', 'tai', 'lieu'],
  ['trade', 'erp', 'erpnext', 'supply', 'chain', 'logistics', 'chuoi', 'cung', 'ung', 'chung', 'tu', 'kho', 'van'],
  ['draft', 'ragdraftingai', 'legal', 'contract', 'document', 'phap', 'ly', 'soan', 'thao', 'van', 'ban', 'quy', 'chuan'],
  ['agent', 'autonomous', 'workflow', 'orchestration', 'tac', 'tu', 'hanh', 'reasoning', 'assistant'],
  ['danasea', 'pbl6', 'tourism', 'marine', 'booking', 'du', 'lich', 'bien', 'da', 'nang', 'clean', 'architecture'],
  ['jobio', 'recruitment', 'talent', 'ats', 'candidate', 'tuyen', 'dung', 'ung', 'vien', 'django'],
  ['lap3t', 'ecommerce', 'laptop', 'retail', 'order', 'inventory', 'ban', 'le', 'don', 'hang', 'ton', 'kho'],
  ['fastapi', 'python', 'pytorch', 'tensorflow', 'ml', 'ai', 'model', 'llm', 'team', 'lead'],
  ['java', 'spring', 'boot', 'mysql', 'postgresql', 'postgres', 'mongodb', 'redis', 'database', 'sql'],
  ['react', 'nextjs', 'typescript', 'three', 'webgl', 'frontend', 'ui', '3d'],
  ['docker', 'gcp', 'cloud', 'firebase', 'nginx', 'github', 'actions', 'linux', 'devops', 'infra'],
  ['dut', 'bach', 'khoa', 'university', 'education', 'hoc', 'van', 'truong', '2005', '2027', 'tot', 'nghiep'],
  ['english', 'toeic', '865', 'cefr', 'c1', 'vietnamese', 'language', 'ngoai', 'ngu', 'tieng', 'anh'],
  ['quang', 'tri', 'thanh', 'co', 'que', 'huong', 'hometown', 'citadel', 'motto', 'khau', 'hieu', 'hard'],
  ['contact', 'email', 'facebook', 'capkhanhs', 'gmail', 'github', 'lien', 'he', 'tuyen', 'capkimkhanh'],
];

const KNOWLEDGE_CHUNKS: KnowledgeChunk[] = [
  {
    id: 'chunk-trade-rag',
    projectIndex: 0,
    clusterId: 'trade-rag',
    clusterLabel: 'TRADE RAG',
    image: PROJECT_CLUSTERS[0]!.image,
    sourceName: 'github.com/capkimkhanh2k5/TRADE_RAG',
    sourceUrl: 'https://github.com/capkimkhanh2k5/TRADE_RAG',
    keywords: ['trade', 'rag', 'erp', 'erpnext', 'supply chain', 'logistics', 'fastapi', 'python', 'team lead', 'devops'],
    title: {
      vi: 'TRADE RAG — Tích hợp RAG vào ERPNext cho Chuỗi cung ứng',
      en: 'TRADE RAG — ERPNext Supply-Chain RAG Pipeline',
    },
    content: {
      vi: 'Đảm nhận Team Lead, AI Engineer, Backend và DevOps cho hệ thống RAG kết nối trực tiếp ERPNext trên Python & FastAPI giúp tự động hóa tra cứu chứng từ chuỗi cung ứng.',
      en: 'Served as Team Lead, AI Engineer, Backend, and DevOps for this Python/FastAPI RAG engine integrated directly with ERPNext for supply-chain retrieval.',
    },
  },
  {
    id: 'chunk-rag-drafting',
    projectIndex: 1,
    clusterId: 'rag-drafting-ai',
    clusterLabel: 'RagDraftingAI',
    image: PROJECT_CLUSTERS[1]!.image,
    sourceName: 'github.com/capkimkhanh2k5/RagDraftingAI',
    sourceUrl: 'https://github.com/capkimkhanh2k5/RagDraftingAI',
    keywords: ['ragdraftingai', 'legal', 'drafting', 'ai agent', 'autonomous', 'phap ly', 'soan thao', 'fastapi', 'team lead'],
    title: {
      vi: 'RagDraftingAI — Autonomous AI Agent soạn thảo văn bản pháp lý',
      en: 'RagDraftingAI — Autonomous Legal Drafting AI Agent',
    },
    content: {
      vi: 'Phụ trách Team Lead, AI, Backend và DevOps cho tác tử AI tự hành kết hợp truy xuất RAG nhằm đối chiếu quy chuẩn và soạn thảo văn bản pháp lý chuẩn hóa.',
      en: 'Led Team Lead, AI, Backend, and DevOps execution for an autonomous AI Agent combining statutory RAG grounding with FastAPI legal document drafting.',
    },
  },
  {
    id: 'chunk-danasea',
    projectIndex: 2,
    clusterId: 'danasea-pbl6',
    clusterLabel: 'DANASEA · PBL6',
    image: PROJECT_CLUSTERS[2]!.image,
    sourceName: 'github.com/capkimkhanh2k5/PBL6_HTTT',
    sourceUrl: 'https://github.com/capkimkhanh2k5/PBL6_HTTT',
    keywords: ['danasea', 'pbl6', 'clean architecture', 'spring boot', 'java', 'mysql', 'react', 'tourism', 'da nang'],
    title: {
      vi: 'DANASEA · PBL6 — Clean Architecture & AI Agent tại Đà Nẵng',
      en: 'DANASEA · PBL6 — Clean Architecture & AI Travel Agent',
    },
    content: {
      vi: 'Giữ vai trò Team Lead, AI Engineer, Backend và DevOps xây dựng nền tảng du lịch biển Đà Nẵng theo Clean Architecture với Java Spring Boot, React, MySQL và AI Agent.',
      en: 'Led the team across AI, Backend, and DevOps to build a Clean-Architecture Da Nang marine tourism platform on Java Spring Boot, React, MySQL, and AI Agent.',
    },
  },
  {
    id: 'chunk-jobio',
    projectIndex: 3,
    clusterId: 'jobio',
    clusterLabel: 'JOBIO',
    image: PROJECT_CLUSTERS[3]!.image,
    sourceName: 'github.com/capkimkhanh2k5/JOBIO',
    sourceUrl: 'https://github.com/capkimkhanh2k5/JOBIO',
    keywords: ['jobio', 'django', 'postgresql', 'react', 'recruitment', 'talent', 'tuyen dung', 'ung vien'],
    title: {
      vi: 'JOBIO — Hệ thống Tuyển dụng & Quản trị Ứng viên',
      en: 'JOBIO — Intelligent Recruitment & Talent Platform',
    },
    content: {
      vi: 'Team Lead kiêm AI Engineer, Backend & DevOps phát triển nền tảng tuyển dụng và theo dõi hồ sơ ứng viên trên Python/Django, React và PostgreSQL.',
      en: 'Led AI, Backend, and DevOps delivery for an intelligent recruitment and ATS platform built on Python/Django, React, and PostgreSQL.',
    },
  },
  {
    id: 'chunk-lap3t',
    projectIndex: 4,
    clusterId: 'lap3t',
    clusterLabel: 'Lap3T E-Commerce',
    image: PROJECT_CLUSTERS[4]!.image,
    sourceName: 'github.com/capkimkhanh2k5',
    sourceUrl: 'https://github.com/capkimkhanh2k5?tab=repositories',
    keywords: ['lap3t', 'ecommerce', 'laptop', 'spring boot', 'java', 'mysql', 'inventory', 'ban le', 'ton kho'],
    title: {
      vi: 'Lap3T E-Commerce — Bán lẻ Laptop & Quản lý Tồn kho',
      en: 'Lap3T E-Commerce — Laptop Retail & Order Engine',
    },
    content: {
      vi: 'Đảm nhiệm Team Lead, Backend & DevOps cho hệ thống thương mại điện tử bán lẻ laptop với quy trình đơn hàng và kiểm soát tồn kho trên Spring Boot và MySQL.',
      en: 'Led Backend and DevOps architecture for a laptop retail e-commerce platform with transactional order workflows on Java Spring Boot and MySQL.',
    },
  },
  {
    id: 'chunk-identity-motto',
    projectIndex: 0,
    clusterId: 'trade-rag',
    clusterLabel: 'CAP KIM KHANH · 2005',
    image: OWNER_PROFILE.heroImage,
    sourceName: 'github.com/capkimkhanh2k5',
    sourceUrl: 'https://github.com/capkimkhanh2k5',
    keywords: ['2005', '2027', 'bach khoa', 'dut', 'ai engineer', 'team lead', 'devops', 'motto', 'khau hieu', 'work so hard'],
    title: {
      vi: 'Cáp Kim Khánh (2005) — AI Engineer tại ĐH Bách khoa Đà Nẵng',
      en: 'Cap Kim Khanh (2005) — AI Engineer at DUT, Class of 2027',
    },
    content: {
      vi: `Sinh năm 2005, theo học AI Engineer tại Trường Đại học Bách khoa - Đại học Đà Nẵng (dự kiến tốt nghiệp 2027). Giữ vai trò Team Lead, AI Engineer, Backend & DevOps với phương châm: "${OWNER_PROFILE.motto}"`,
      en: `Born in 2005, AI Engineer student at Da Nang University of Science and Technology (DUT, expected graduation 2027). Works end-to-end as Team Lead, AI Engineer, Backend & DevOps under the motto: "${OWNER_PROFILE.motto}"`,
    },
  },
  {
    id: 'chunk-quang-tri',
    projectIndex: 2,
    clusterId: 'danasea-pbl6',
    clusterLabel: 'THÀNH CỔ QUẢNG TRỊ',
    image: OWNER_PROFILE.citadelImage,
    sourceName: 'Quảng Trị · Quê hương',
    sourceUrl: '#hometown',
    keywords: ['quang tri', 'thanh co', 'que huong', 'que quan', 'hometown', 'citadel', 'hoa dang', 'vauban'],
    title: {
      vi: 'Quê quán: Thành cổ Quảng Trị — Cội nguồn bản lĩnh bền bỉ',
      en: 'Hometown: Quang Tri Ancient Citadel — Roots of Resilience',
    },
    content: {
      vi: 'Quê hương tại Thành cổ Quảng Trị, mảnh đất anh hùng bên dòng Thạch Hãn — nơi hun đúc tinh thần kỷ luật, bền bỉ và khát vọng cống hiến trong từng hệ thống AI.',
      en: 'Hailing from Quang Tri Ancient Citadel, Vietnam — a historic hometown of courage and resilience that shapes his relentless engineering work ethic.',
    },
  },
  {
    id: 'chunk-language',
    projectIndex: 2,
    clusterId: 'danasea-pbl6',
    clusterLabel: 'DUT · TOEIC 865',
    image: OWNER_PROFILE.heroImage,
    sourceName: 'DUT · TOEIC 865 / C1',
    sourceUrl: 'mailto:capkimkhanh@gmail.com',
    keywords: ['toeic', '865', 'cefr', 'c1', 'english', 'tieng anh', 'ngoai ngu'],
    title: {
      vi: 'Trình độ Ngoại ngữ — Tiếng Việt Bản ngữ & TOEIC 865 (CEFR C1)',
      en: 'Language Proficiency — Native Vietnamese & TOEIC 865 (CEFR C1)',
    },
    content: {
      vi: 'Sử dụng Tiếng Việt bản ngữ và Tiếng Anh chuyên môn trình độ CEFR C1 (TOEIC 865/990), sẵn sàng làm việc trực tiếp trong các dự án công nghệ quốc tế.',
      en: 'Native Vietnamese speaker with CEFR C1 professional English proficiency (TOEIC 865/990), ready for global engineering collaboration.',
    },
  },
  {
    id: 'chunk-contact',
    projectIndex: 0,
    clusterId: 'trade-rag',
    clusterLabel: 'LIÊN HỆ TRỰC TIẾP',
    image: OWNER_PROFILE.heroImage,
    sourceName: 'facebook.com/capkhanhs',
    sourceUrl: OWNER_PROFILE.facebookUrl,
    keywords: ['contact', 'email', 'facebook', 'capkhanhs', 'gmail', 'github', 'lien he', 'cap kim khanh'],
    title: {
      vi: 'Liên hệ Cáp Kim Khánh — Email, GitHub & Facebook',
      en: 'Connect with Cap Kim Khanh — Email, GitHub & Facebook',
    },
    content: {
      vi: 'Kết nối qua email capkimkhanh@gmail.com, Facebook facebook.com/capkhanhs hoặc xem toàn bộ mã nguồn tại github.com/capkimkhanh2k5.',
      en: 'Reach out directly via capkimkhanh@gmail.com, Facebook (facebook.com/capkhanhs), or GitHub (github.com/capkimkhanh2k5).',
    },
  },
];

function stripVietnameseDiacritics(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function hashNgram(gram: string): number {
  let h = 2166136261;
  for (let i = 0; i < gram.length; i += 1) {
    h ^= gram.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function embedText(rawText: string): Float32Array {
  const vec = new Float32Array(VECTOR_DIM);
  const normalized = stripVietnameseDiacritics(rawText);
  const tokens = normalized.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);

  for (const token of tokens) {
    CONCEPT_GROUPS.forEach((group, idx) => {
      if (idx < CONCEPT_DIMS) {
        for (const kw of group) {
          if (token === kw || (kw.length >= 4 && token.includes(kw))) {
            vec[idx] = (vec[idx] ?? 0) + 2.4;
          }
        }
      }
    });

    const padded = `^${token}$`;
    for (let i = 0; i <= padded.length - 3; i += 1) {
      const gram = padded.slice(i, i + 3);
      const bucket = CONCEPT_DIMS + (hashNgram(gram) % (VECTOR_DIM - CONCEPT_DIMS));
      vec[bucket] = (vec[bucket] ?? 0) + 0.65;
    }
  }

  let norm = 0;
  for (let i = 0; i < vec.length; i += 1) {
    const val = vec[i] ?? 0;
    norm += val * val;
  }
  const denom = Math.sqrt(norm) || 1;
  for (let i = 0; i < vec.length; i += 1) {
    vec[i] = (vec[i] ?? 0) / denom;
  }
  return vec;
}

function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  let dot = 0;
  for (let i = 0; i < VECTOR_DIM; i += 1) {
    dot += (a[i] ?? 0) * (b[i] ?? 0);
  }
  return Math.max(0, Math.min(1, dot));
}

const INDEXED_VECTORS = KNOWLEDGE_CHUNKS.map((chunk) => {
  const combinedText = [
    chunk.clusterLabel,
    chunk.title.en,
    chunk.title.vi,
    chunk.content.en,
    chunk.content.vi,
    chunk.keywords.join(' '),
  ].join(' ');
  return {
    chunk,
    vector: embedText(combinedText),
  };
});

export const QUICK_RAG_QUERIES: { id: string; query: { vi: string; en: string } }[] = [
  {
    id: 'q-erp-rag',
    query: {
      vi: 'Khánh tích hợp RAG vào hệ thống ERP chuỗi cung ứng như thế nào?',
      en: 'How did Khanh integrate RAG with ERPNext for supply chain?',
    },
  },
  {
    id: 'q-legal-agent',
    query: {
      vi: 'Dự án AI Agent soạn thảo văn bản pháp lý hoạt động ra sao?',
      en: 'How does the autonomous legal drafting AI Agent work?',
    },
  },
  {
    id: 'q-quang-tri',
    query: {
      vi: 'Quê hương Thành cổ Quảng Trị và phương châm làm việc của Khánh?',
      en: 'Tell me about his Quang Tri hometown and personal motto.',
    },
  },
  {
    id: 'q-roles-dut',
    query: {
      vi: 'Vai trò Team Lead, Backend, DevOps và dự kiến tốt nghiệp 2027?',
      en: 'What are his roles across projects and DUT 2027 graduation?',
    },
  },
];

export function queryClientRag(userQuery: string, _lang: Language): RagQueryResult {
  const start = performance.now();
  const trimmed = userQuery.trim() || QUICK_RAG_QUERIES[0]!.query.vi;
  const queryVec = embedText(trimmed);

  const scored: RetrievedChunk[] = INDEXED_VECTORS.map(({ chunk, vector }) => ({
    chunk,
    similarity: cosineSimilarity(queryVec, vector),
  })).sort((a, b) => b.similarity - a.similarity);

  const topMatches = scored.slice(0, 3);
  const primary = topMatches[0]!;
  const secondary = topMatches[1];

  const synthesizedVi =
    secondary && secondary.similarity > 0.28
      ? `${primary.chunk.content.vi} Ngoài ra: ${secondary.chunk.content.vi}`
      : primary.chunk.content.vi;

  const synthesizedEn =
    secondary && secondary.similarity > 0.28
      ? `${primary.chunk.content.en} Additionally: ${secondary.chunk.content.en}`
      : primary.chunk.content.en;

  const elapsed = Math.max(0.3, Number((performance.now() - start).toFixed(2)));

  return {
    query: trimmed,
    latencyMs: elapsed,
    answer: {
      vi: synthesizedVi,
      en: synthesizedEn,
    },
    topProjectIndex: primary.chunk.projectIndex,
    topClusterId: primary.chunk.clusterId,
    topClusterLabel: primary.chunk.clusterLabel,
    topImage: primary.chunk.image,
    topSimilarity: Number(Math.max(0.45, primary.similarity).toFixed(2)),
    matches: topMatches,
  };
}
