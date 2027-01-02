import { Language, PROJECT_CLUSTERS } from '../data/profileData';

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
  ['fastapi', 'python', 'pytorch', 'tensorflow', 'ml', 'ai', 'model', 'llm'],
  ['java', 'spring', 'boot', 'mysql', 'postgresql', 'postgres', 'mongodb', 'redis', 'database', 'sql'],
  ['react', 'nextjs', 'typescript', 'three', 'webgl', 'frontend', 'ui', '3d'],
  ['docker', 'gcp', 'cloud', 'firebase', 'nginx', 'github', 'actions', 'linux', 'devops', 'infra'],
  ['dut', 'bach', 'khoa', 'university', 'education', 'hoc', 'van', 'truong', 'dai', 'hoc', 'sinh', 'vien'],
  ['english', 'toeic', '865', 'cefr', 'c1', 'vietnamese', 'language', 'ngoai', 'ngu', 'tieng', 'anh'],
  ['contact', 'email', 'hire', 'cv', 'gmail', 'github', 'lien', 'he', 'tuyen', 'capkimkhanh'],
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
    keywords: ['trade', 'rag', 'erp', 'erpnext', 'supply chain', 'logistics', 'fastapi', 'python', 'chuoi cung ung', 'chung tu'],
    title: {
      vi: 'TRADE RAG — Tích hợp RAG vào ERPNext cho Chuỗi cung ứng',
      en: 'TRADE RAG — ERPNext Supply-Chain RAG Pipeline',
    },
    content: {
      vi: 'Hệ thống RAG xây dựng trên Python & FastAPI kết nối trực tiếp với ERPNext, tự động phân mảnh và truy vấn chứng từ thương mại, rút ngắn thời gian tra cứu vận hành chuỗi cung ứng.',
      en: 'Python & FastAPI RAG engine integrated with ERPNext to index supply-chain documentation and automate high-precision logistics document queries.',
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
    keywords: ['ragdraftingai', 'legal', 'drafting', 'ai agent', 'autonomous', 'phap ly', 'soan thao', 'van ban', 'fastapi'],
    title: {
      vi: 'RagDraftingAI — Autonomous AI Agent soạn thảo văn bản pháp lý',
      en: 'RagDraftingAI — Autonomous Legal Drafting AI Agent',
    },
    content: {
      vi: 'AI Agent tự hành kết hợp truy xuất RAG để đối chiếu điều khoản quy chuẩn và xuất bản thảo văn bản pháp lý chuẩn hóa định dạng thông qua backend FastAPI.',
      en: 'Autonomous AI Agent pairing statutory RAG retrieval with structured formatting workflows over FastAPI to draft compliant legal documents.',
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
    keywords: ['danasea', 'pbl6', 'clean architecture', 'spring boot', 'java', 'mysql', 'react', 'tourism', 'du lich', 'da nang'],
    title: {
      vi: 'DANASEA · PBL6 — Clean Architecture & AI Agent tại Đà Nẵng',
      en: 'DANASEA · PBL6 — Clean Architecture & AI Travel Agent',
    },
    content: {
      vi: 'Nền tảng đặt dịch vụ du lịch biển Đà Nẵng phát triển theo Clean Architecture với Java Spring Boot, React, MySQL và tích hợp AI Agent tư vấn hành trình.',
      en: 'Da Nang marine tourism booking platform architected with Clean Architecture in Java Spring Boot, React, and MySQL with an integrated AI Agent.',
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
      vi: 'Nền tảng theo dõi hồ sơ ứng viên và quy trình tuyển dụng xây dựng trên Python/Django, React và PostgreSQL.',
      en: 'Intelligent recruitment and candidate tracking platform powered by Python/Django, React, and PostgreSQL.',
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
      vi: 'Hệ thống thương mại điện tử bán lẻ laptop xử lý luồng đặt hàng và đồng bộ tồn kho chính xác trên nền Java Spring Boot và MySQL.',
      en: 'Laptop retail e-commerce system implementing transactional order workflows and SKU inventory management on Java Spring Boot and MySQL.',
    },
  },
  {
    id: 'chunk-ai-stack',
    projectIndex: 1,
    clusterId: 'rag-drafting-ai',
    clusterLabel: 'AI & DATA CORE',
    image: './images/hero-ai-architect.png',
    sourceName: 'github.com/capkimkhanh2k5',
    sourceUrl: 'https://github.com/capkimkhanh2k5',
    keywords: ['pytorch', 'tensorflow', 'rag', 'ai agent', 'python', 'fastapi', 'ml', 'deep learning', 'model', 'ky nang'],
    title: {
      vi: 'Năng lực Lõi AI, RAG & Backend Production',
      en: 'Core AI, RAG & Production Backend Stack',
    },
    content: {
      vi: 'Thành thạo PyTorch, TensorFlow, thiết kế RAG & Autonomous AI Agent, đồng thời triển khai API hiệu năng cao với FastAPI, Django và Spring Boot.',
      en: 'Experienced in PyTorch, TensorFlow, RAG retrieval, and Autonomous AI Agents integrated directly with FastAPI, Django, and Spring Boot APIs.',
    },
  },
  {
    id: 'chunk-infra',
    projectIndex: 0,
    clusterId: 'trade-rag',
    clusterLabel: 'CLOUD & INFRA',
    image: './images/hero-ai-architect.png',
    sourceName: 'github.com/capkimkhanh2k5',
    sourceUrl: 'https://github.com/capkimkhanh2k5',
    keywords: ['docker', 'gcp', 'google cloud', 'firebase', 'nginx', 'github actions', 'linux', 'postgres', 'redis', 'mongodb', 'devops'],
    title: {
      vi: 'Hạ tầng Dữ liệu & DevOps (Docker · GCP · Redis)',
      en: 'Data Systems & Cloud DevOps Infrastructure',
    },
    content: {
      vi: 'Vận hành cơ sở dữ liệu PostgreSQL, MongoDB, Redis, MySQL và đóng gói triển khai trên Docker, Google Cloud Platform (GCP), Firebase, Nginx và GitHub Actions.',
      en: 'Production persistence across PostgreSQL, MongoDB, Redis, and MySQL deployed via Docker, GCP, Firebase, Nginx, and GitHub Actions.',
    },
  },
  {
    id: 'chunk-education-language',
    projectIndex: 2,
    clusterId: 'danasea-pbl6',
    clusterLabel: 'DUT · CREDENTIALS',
    image: './images/hero-ai-architect.png',
    sourceName: 'DUT · TOEIC 865 / C1',
    sourceUrl: 'mailto:capkimkhanh@gmail.com',
    keywords: ['bach khoa', 'da nang', 'dut', 'university', 'truong', 'hoc van', 'toeic', '865', 'cefr', 'c1', 'english', 'tieng anh'],
    title: {
      vi: 'Trường ĐH Bách khoa Đà Nẵng (DUT) & Chứng chỉ TOEIC 865 (C1)',
      en: 'Da Nang University of Science & Technology (DUT) · TOEIC 865',
    },
    content: {
      vi: 'Theo học tại Trường Đại học Bách khoa - Đại học Đà Nẵng (DUT). Tiếng Việt bản ngữ và Tiếng Anh chuyên môn trình độ CEFR C1 (TOEIC 865/990).',
      en: 'Trained at Da Nang University of Science and Technology (DUT). Native Vietnamese speaker with CEFR C1 professional English proficiency (TOEIC 865/990).',
    },
  },
  {
    id: 'chunk-contact',
    projectIndex: 0,
    clusterId: 'trade-rag',
    clusterLabel: 'CONTACT SIGNAL',
    image: './images/hero-ai-architect.png',
    sourceName: 'capkimkhanh@gmail.com',
    sourceUrl: 'mailto:capkimkhanh@gmail.com',
    keywords: ['contact', 'email', 'hire', 'cv', 'gmail', 'github', 'lien he', 'tuyen dung', 'phong van', 'cap kim khanh'],
    title: {
      vi: 'Thông tin Liên hệ Trực tiếp — Cáp Kim Khánh',
      en: 'Direct Contact & Collaboration Channels',
    },
    content: {
      vi: 'Liên hệ hợp tác hoặc phỏng vấn qua email capkimkhanh@gmail.com hoặc xem toàn bộ mã nguồn tại github.com/capkimkhanh2k5 (Đà Nẵng, Việt Nam).',
      en: 'Available for Software & AI Engineering opportunities via capkimkhanh@gmail.com or github.com/capkimkhanh2k5 (based in Da Nang, Vietnam).',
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
    id: 'q-backend-clean',
    query: {
      vi: 'Kinh nghiệm Java Spring Boot, Clean Architecture và FastAPI?',
      en: 'What is his backend stack across Spring Boot, Django, and FastAPI?',
    },
  },
  {
    id: 'q-edu-toeic',
    query: {
      vi: 'Học vấn Bách khoa Đà Nẵng và trình độ tiếng Anh TOEIC?',
      en: 'Tell me about his DUT university background and English proficiency.',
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
      ? `${primary.chunk.content.vi} Ngoài ra, hồ sơ còn nổi bật với: ${secondary.chunk.content.vi}`
      : primary.chunk.content.vi;

  const synthesizedEn =
    secondary && secondary.similarity > 0.28
      ? `${primary.chunk.content.en} Related capability: ${secondary.chunk.content.en}`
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
