export type Language = 'vi' | 'en';

export interface LocalizedText {
  vi: string;
  en: string;
}

export interface PersonalPhoto {
  id: string;
  chapterCode: '01' | '02' | '03' | '04';
  src: string;
  objectPosition: string;
  tag: LocalizedText;
  headline: LocalizedText;
  aiObservation: LocalizedText;
  narrative: LocalizedText;
  caption: LocalizedText;
  highlights: { label: LocalizedText; value: LocalizedText }[];
}

export interface ProjectCluster {
  id: string;
  code: string;
  name: string;
  image: string;
  roleBadge: string;
  category: LocalizedText;
  summary: LocalizedText;
  architectureNote: LocalizedText;
  tech: string[];
  githubUrl: string;
  centroid: [number, number, number];
  accent: 'gold' | 'champagne';
  pipeline: {
    stage: string;
    label: LocalizedText;
    detail: string;
  }[];
  metrics: {
    label: LocalizedText;
    value: string;
  }[];
}

export interface ExpertisePillar {
  id: string;
  number: string;
  roleTag: LocalizedText;
  metricBadge: string;
  title: LocalizedText;
  description: LocalizedText;
  stack: string[];
  topologyNodes: { step: string; name: string; sub: string }[];
}

export interface TechArsenalItem {
  name: string;
  domain: LocalizedText;
  projects: string[];
}

export const OWNER_PROFILE = {
  handle: 'capkimkhanh2k5',
  fullName: 'Cap Kim Khanh',
  fullNameVi: 'Cáp Kim Khánh',
  birthYear: '2005',
  expectedGraduation: '2027',
  motto: 'Work so hard that it would be unreasonable for you not to succeed!',
  rolesSummary: 'Team Lead · AI Engineer · Backend · DevOps',
  citadelImage: './images/quang-tri-citadel.png',
  heroImage: './images/hero-ai-architect.png',
  role: {
    vi: 'AI Engineer · ĐH Bách khoa Đà Nẵng (DUT)',
    en: 'AI Engineer · Da Nang University of Science and Technology',
  },
  university: {
    vi: 'Trường Đại học Bách khoa - Đại học Đà Nẵng (DUT)',
    en: 'Da Nang University of Science and Technology (DUT)',
  },
  hometown: {
    vi: 'Thành cổ Quảng Trị, Quảng Trị',
    en: 'Quang Tri Ancient Citadel, Quang Tri',
  },
  location: {
    vi: 'Quảng Trị → Đà Nẵng, Việt Nam',
    en: 'Quang Tri → Da Nang, Vietnam',
  },
  email: 'capkimkhanh@gmail.com',
  githubUrl: 'https://github.com/capkimkhanh2k5',
  facebookUrl: 'https://www.facebook.com/capkhanhs',
  languages: [
    {
      code: 'VI',
      name: { vi: 'Tiếng Việt', en: 'Vietnamese' },
      level: { vi: 'Bản ngữ · 100%', en: 'Native Speaker · 100%' },
      ratio: 100,
    },
    {
      code: 'EN',
      name: { vi: 'Tiếng Anh', en: 'English' },
      level: { vi: 'CEFR C1 · TOEIC 865/990', en: 'CEFR C1 · TOEIC 865/990' },
      ratio: 87,
    },
  ],
};

export const PERSONAL_PHOTOS: PersonalPhoto[] = [
  {
    id: 'photo-sunrise',
    chapterCode: '01',
    src: './personal-photos/web/khanh-dalat-sunrise.jpg',
    objectPosition: 'object-[48%_28%]',
    tag: { vi: '2005 · QUẢNG TRỊ · DUT', en: '2005 · QUANG TRI · DUT' },
    headline: {
      vi: 'Cáp Kim Khánh — Kỹ sư AI trẻ từ Quảng Trị',
      en: 'Cap Kim Khanh — AI Engineer Shaped in Quang Tri',
    },
    aiObservation: {
      vi: 'AI nhận diện: Bình minh sớm phản chiếu sự kiên định từ Thành cổ Quảng Trị tới Bách khoa Đà Nẵng.',
      en: 'AI Vision Lock: Early sunrise framing grounded discipline rooted in Quang Tri toward DUT Da Nang.',
    },
    narrative: {
      vi: 'Sinh năm 2005 tại vùng đất Thành cổ Quảng Trị giàu truyền thống kiên cường, tôi hiện theo học chuyên ngành AI Engineer tại Trường Đại học Bách khoa - Đại học Đà Nẵng (dự kiến tốt nghiệp 2027).',
      en: 'Born in 2005 with heritage in historic Quang Tri Ancient Citadel, I am training as an AI Engineer at Da Nang University of Science and Technology (expected graduation 2027).',
    },
    caption: {
      vi: 'Giữ kỷ luật bền bỉ từ những giờ đầu tiên mỗi ngày để biến mục tiêu lớn thành hiện thực.',
      en: 'Starting every morning with steady discipline and a clear roadmap for ambitious engineering.',
    },
    highlights: [
      {
        label: { vi: 'Sinh năm · Đại học', en: 'Birth · University' },
        value: { vi: '2005 · ĐH Bách khoa Đà Nẵng (2027)', en: '2005 · DUT Da Nang (2027)' },
      },
      {
        label: { vi: 'Quê quán', en: 'Hometown' },
        value: { vi: 'Thành cổ Quảng Trị', en: 'Quang Tri Ancient Citadel' },
      },
    ],
  },
  {
    id: 'photo-dome',
    chapterCode: '02',
    src: './personal-photos/web/khanh-artichoke-dome.jpg',
    objectPosition: 'object-[54%_22%]',
    tag: { vi: 'TƯ DUY & KHẨU HIỆU', en: 'MINDSET & MOTTO' },
    headline: {
      vi: 'Biến Nỗ lực Vượt ngưỡng thành Tiêu chuẩn Kỹ thuật',
      en: 'Turning Relentless Effort into Engineering Standard',
    },
    aiObservation: {
      vi: 'AI phân tích: Kết cấu mái vòm hình học tương đồng với cách thiết kế hệ thống RAG & Graph đa tầng.',
      en: 'AI Vision Lock: Geometric structural symmetry echoes disciplined RAG & system topology design.',
    },
    narrative: {
      vi: 'Trước mọi bài toán AI phức tạp, tôi chọn cách đào sâu bản chất toán học, kiểm chứng dữ liệu nghiêm ngặt và không ngừng rèn giũa sản phẩm đến khi vận hành ổn định.',
      en: 'Confronting hard AI engineering challenges means diving deep into architecture fundamentals, validating grounded retrieval, and refining every detail until production-ready.',
    },
    caption: {
      vi: 'Theo đuổi AI thực chiến — gắn kết mô hình thông minh với kiến trúc hệ thống vững chắc.',
      en: 'Pursuing practical AI engineering — connecting intelligent models with resilient system architecture.',
    },
    highlights: [
      {
        label: { vi: 'Phương châm sống', en: 'Core Principle' },
        value: { vi: 'Kỷ luật & Nỗ lực tối đa', en: 'Relentless Work Ethic' },
      },
      {
        label: { vi: 'Trọng tâm AI', en: 'AI Focus' },
        value: { vi: 'RAG Thực chiến & Agents', en: 'Grounded RAG & Agents' },
      },
    ],
  },
  {
    id: 'photo-motion',
    chapterCode: '03',
    src: './personal-photos/web/khanh-street-motion.jpg',
    objectPosition: 'object-[56%_20%]',
    tag: { vi: 'TEAM LEAD · AI · BE · DEVOPS', en: 'TEAM LEAD · AI · BE · DEVOPS' },
    headline: {
      vi: 'Điều phối Trọn vẹn từ Lõi AI đến Hạ tầng Cloud',
      en: 'End-to-End Ownership from AI Core to Cloud DevOps',
    },
    aiObservation: {
      vi: 'AI nhận diện: Nhịp chuyển động liên tục thể hiện vai trò dẫn dắt 4 mảng Team Lead, AI, BE & DevOps.',
      en: 'AI Vision Lock: Forward motion aligns with full-cycle ownership across Lead, AI, Backend & DevOps.',
    },
    narrative: {
      vi: 'Trên tất cả dự án từ TRADE RAG, RagDraftingAI đến DANASEA · PBL6, tôi trực tiếp giữ cả 4 vai trò: Team Lead định hướng, AI Engineer xây dựng RAG/Agents, Backend FastAPI/Spring Boot và DevOps Docker/GCP.',
      en: 'Across TRADE RAG, RagDraftingAI, and DANASEA · PBL6, I take full ownership as Team Lead, AI Engineer designing RAG & Agents, Backend API architect, and DevOps delivery lead.',
    },
    caption: {
      vi: 'Luôn tiến về phía trước giữa nhịp đổi mới liên tục, đảm nhận trọn vẹn từ AI đến hạ tầng.',
      en: 'Moving with purpose through rapid technological shifts, owning delivery from AI core to DevOps.',
    },
    highlights: [
      {
        label: { vi: '4 Vai trò Trọn gói', en: 'Full-Cycle Roles' },
        value: { vi: 'Team Lead · AI · BE · DevOps', en: 'Team Lead · AI · BE · DevOps' },
      },
      {
        label: { vi: 'Dự án Tiêu biểu', en: 'Flagship Systems' },
        value: { vi: 'TRADE RAG · RagDraft · DANASEA', en: 'TRADE RAG · RagDraft · DANASEA' },
      },
    ],
  },
  {
    id: 'photo-horizon',
    chapterCode: '04',
    src: './personal-photos/web/khanh-tower-backview.jpg',
    objectPosition: 'object-[54%_24%]',
    tag: { vi: 'TOEIC 865 · CỘT MỐC 2027', en: 'TOEIC 865 · CLASS OF 2027' },
    headline: {
      vi: 'Sẵn sàng Vươn ra Toàn cầu với Cột mốc 2027',
      en: 'Built for Global Impact Toward Graduation 2027',
    },
    aiObservation: {
      vi: 'AI phân tích: Điểm nhìn hướng lên tháp sáng — biểu trưng cho khát vọng chinh phục tiêu chuẩn quốc tế.',
      en: 'AI Vision Lock: Upward vantage point toward illuminated tower reflecting global engineering readiness.',
    },
    narrative: {
      vi: 'Với năng lực Tiếng Việt bản ngữ và Tiếng Anh chuyên môn CEFR C1 (TOEIC 865/990), tôi sẵn sàng cộng tác trong các đội ngũ kỹ thuật quốc tế và tạo ra những hệ thống AI mang lại giá trị thực.',
      en: 'Fluent in native Vietnamese and CEFR C1 professional English (TOEIC 865/990), I am ready to collaborate globally and build high-impact AI software by 2027 and beyond.',
    },
    caption: {
      vi: 'Hướng tới cột mốc kỹ sư 2027 tại Bách khoa Đà Nẵng cùng khát vọng tạo sản phẩm có giá trị thật.',
      en: 'Building toward 2027 graduation at DUT with a commitment to high-impact production software.',
    },
    highlights: [
      {
        label: { vi: 'Chứng chỉ Ngoại ngữ', en: 'Language Proficiency' },
        value: { vi: 'CEFR C1 · TOEIC 865/990', en: 'CEFR C1 · TOEIC 865/990' },
      },
      {
        label: { vi: 'Định hướng 2027', en: '2027 Trajectory' },
        value: { vi: 'Global AI & Systems Lead', en: 'Global AI & Systems Lead' },
      },
    ],
  },
];

export const EXPERTISE_PILLARS: ExpertisePillar[] = [
  {
    id: 'ai-core',
    number: '01',
    roleTag: { vi: 'AI ENGINEER · RAG ARCHITECT', en: 'AI ENGINEER · RAG ARCHITECT' },
    metricBadge: 'HNSW · ReAct · Grounded AI',
    title: {
      vi: 'Trí tuệ RAG & Tác tử AI Tự hành',
      en: 'RAG Systems & Autonomous Agents',
    },
    description: {
      vi: 'Thiết kế pipeline RAG truy xuất ngữ nghĩa chính xác từ dữ liệu doanh nghiệp và điều phối AI Agent đa bước phục vụ tự động hóa nghiệp vụ.',
      en: 'Engineering domain-grounded semantic retrieval pipelines and multi-step Autonomous AI Agents built for real business accuracy.',
    },
    stack: ['PyTorch', 'TensorFlow', 'RAG Architecture', 'AI Agents', 'Vector Search'],
    topologyNodes: [
      { step: 'N1', name: 'Document Chunker', sub: 'ERP & Legal Corpus' },
      { step: 'N2', name: 'Semantic Embedder', sub: 'Dense Vectors' },
      { step: 'N3', name: 'ReAct AI Agent', sub: 'Tool & Clause Check' },
      { step: 'N4', name: 'Verified Output', sub: 'Grounded Citations' },
    ],
  },
  {
    id: 'backend-core',
    number: '02',
    roleTag: { vi: 'TEAM LEAD · BACKEND ARCHITECT', en: 'TEAM LEAD · BACKEND ARCHITECT' },
    metricBadge: 'Clean Arch · Async APIs',
    title: {
      vi: 'Team Lead & Kiến trúc Backend Thực chiến',
      en: 'Team Leadership & Production Backends',
    },
    description: {
      vi: 'Dẫn dắt đội ngũ từ phân tích nghiệp vụ đến triển khai API hiệu năng cao trên FastAPI, Django, Java Spring Boot kết hợp React & Next.js.',
      en: 'Leading cross-functional teams from architecture design to scalable APIs in FastAPI, Django, Spring Boot, React, and Next.js.',
    },
    stack: ['Team Lead', 'Python', 'FastAPI', 'Django', 'Java Spring Boot', 'TypeScript', 'React'],
    topologyNodes: [
      { step: 'N1', name: 'System Lead', sub: 'Domain & Clean Spec' },
      { step: 'N2', name: 'FastAPI / Spring', sub: 'High-Throughput Core' },
      { step: 'N3', name: 'ERP & Auth Sync', sub: 'Role-Based Security' },
      { step: 'N4', name: 'React / Next.js', sub: 'Interactive UI Stream' },
    ],
  },
  {
    id: 'infra-core',
    number: '03',
    roleTag: { vi: 'DEVOPS · MULTI-ENGINE DATA', en: 'DEVOPS · MULTI-ENGINE DATA' },
    metricBadge: 'Docker · GCP · CI/CD',
    title: {
      vi: 'DevOps, Dữ liệu & Hạ tầng Cloud',
      en: 'DevOps, Data & Cloud Delivery',
    },
    description: {
      vi: 'Tổ chức dữ liệu đa mô hình trên PostgreSQL, MySQL, MongoDB, Redis và tự động hóa đóng gói, CI/CD qua Docker, Google Cloud (GCP) và Nginx.',
      en: 'Operating multi-engine data layers across PostgreSQL, MySQL, MongoDB, and Redis with automated Docker, GCP, and Nginx pipelines.',
    },
    stack: ['Docker', 'GCP', 'GitHub Actions', 'Nginx', 'PostgreSQL', 'Redis', 'Linux'],
    topologyNodes: [
      { step: 'N1', name: 'GitHub Actions', sub: 'Automated CI Checks' },
      { step: 'N2', name: 'Docker Containers', sub: 'Immutable Runtime' },
      { step: 'N3', name: 'Postgres · Redis', sub: 'ACID + Vector Cache' },
      { step: 'N4', name: 'GCP & Nginx Edge', sub: 'Zero-Downtime Route' },
    ],
  },
];

export const TECH_ARSENAL: TechArsenalItem[] = [
  { name: 'Python', domain: { vi: 'AI Core & Async Backend', en: 'AI Core & Async Backend' }, projects: ['TRADE RAG', 'RagDraftingAI'] },
  { name: 'PyTorch', domain: { vi: 'Deep Learning & Embeddings', en: 'Deep Learning & Embeddings' }, projects: ['TRADE RAG', 'RagDraftingAI'] },
  { name: 'TensorFlow', domain: { vi: 'Neural Modeling', en: 'Neural Modeling' }, projects: ['TRADE RAG', 'DANASEA · PBL6'] },
  { name: 'RAG Architecture', domain: { vi: 'Semantic Retrieval Engine', en: 'Semantic Retrieval Engine' }, projects: ['TRADE RAG', 'RagDraftingAI'] },
  { name: 'AI Agents', domain: { vi: 'Autonomous Multi-Step Logic', en: 'Autonomous Multi-Step Logic' }, projects: ['RagDraftingAI', 'DANASEA · PBL6'] },
  { name: 'FastAPI', domain: { vi: 'High-Speed Python Gateway', en: 'High-Speed Python Gateway' }, projects: ['TRADE RAG', 'RagDraftingAI'] },
  { name: 'Java Spring Boot', domain: { vi: 'Enterprise Clean Architecture', en: 'Enterprise Clean Architecture' }, projects: ['DANASEA · PBL6'] },
  { name: 'Django', domain: { vi: 'Structured Backend Systems', en: 'Structured Backend Systems' }, projects: ['TRADE RAG'] },
  { name: 'TypeScript', domain: { vi: 'Type-Safe Engineering', en: 'Type-Safe Engineering' }, projects: ['DANASEA · PBL6', 'Portfolio 3D'] },
  { name: 'React & Next.js', domain: { vi: 'Modern Interactive Web UI', en: 'Modern Interactive Web UI' }, projects: ['DANASEA · PBL6', 'TRADE RAG'] },
  { name: 'Three.js / WebGL', domain: { vi: 'Realtime 3D Experiences', en: 'Realtime 3D Experiences' }, projects: ['Portfolio 3D'] },
  { name: 'PostgreSQL', domain: { vi: 'Relational & Vector Store', en: 'Relational & Vector Store' }, projects: ['TRADE RAG', 'RagDraftingAI'] },
  { name: 'MySQL', domain: { vi: 'ACID Transactional DB', en: 'ACID Transactional DB' }, projects: ['DANASEA · PBL6'] },
  { name: 'MongoDB', domain: { vi: 'Document Store', en: 'Document Store' }, projects: ['RagDraftingAI'] },
  { name: 'Redis', domain: { vi: 'Low-Latency Cache & Queue', en: 'Low-Latency Cache & Queue' }, projects: ['TRADE RAG', 'RagDraftingAI'] },
  { name: 'Docker', domain: { vi: 'Containerized Deployment', en: 'Containerized Deployment' }, projects: ['TRADE RAG', 'RagDraftingAI', 'DANASEA · PBL6'] },
  { name: 'Google Cloud (GCP)', domain: { vi: 'Cloud Production Hosting', en: 'Cloud Production Hosting' }, projects: ['TRADE RAG', 'RagDraftingAI'] },
  { name: 'Nginx & GitHub CI', domain: { vi: 'Reverse Proxy & Automation', en: 'Reverse Proxy & Automation' }, projects: ['TRADE RAG', 'RagDraftingAI', 'DANASEA · PBL6'] },
];

// Strictly ordered 3 flagship projects: 01 TRADE RAG -> 02 RagDraftingAI -> 03 DANASEA · PBL6
export const PROJECT_CLUSTERS: ProjectCluster[] = [
  {
    id: 'trade-rag',
    code: '01',
    name: 'TRADE RAG',
    image: './images/project-trade-rag.png',
    roleBadge: 'Team Lead · AI Engineer · BE · DevOps',
    category: {
      vi: 'Hệ thống RAG Chuỗi cung ứng & ERPNext',
      en: 'Enterprise Supply-Chain RAG + ERPNext',
    },
    summary: {
      vi: 'Hệ thống RAG kết nối trực tiếp với ERPNext, giúp tối ưu vận hành chuỗi cung ứng và tự động hóa tra cứu chứng từ xuất nhập khẩu.',
      en: 'An AI-powered RAG system integrated directly with ERPNext to optimize supply chains and automate trade document queries.',
    },
    architectureNote: {
      vi: 'Trực tiếp dẫn dắt và xây dựng trọn gói từ lõi truy xuất RAG trên Python/FastAPI, tích hợp ERPNext Backend đến đóng gói triển khai DevOps.',
      en: 'Led end-to-end architecture covering FastAPI RAG pipelines, ERPNext backend integration, and containerized DevOps delivery.',
    },
    tech: ['Python', 'ERPNext', 'RAG', 'FastAPI'],
    githubUrl: 'https://github.com/capkimkhanh2k5/TRADE_RAG',
    centroid: [-3.2, 1.2, 0.5],
    accent: 'gold',
    pipeline: [
      { stage: '01', label: { vi: 'Đồng bộ ERPNext', en: 'ERPNext Sync' }, detail: 'Live Records' },
      { stage: '02', label: { vi: 'Lập chỉ mục Vector', en: 'Semantic Index' }, detail: 'Smart Chunks' },
      { stage: '03', label: { vi: 'Truy xuất FastAPI', en: 'FastAPI Engine' }, detail: 'Top-K Context' },
      { stage: '04', label: { vi: 'Trả lời Chứng từ', en: 'Grounded Answer' }, detail: 'Verified Trade' },
    ],
    metrics: [
      { label: { vi: 'Vai trò', en: 'Roles' }, value: 'Lead · AI · BE · DevOps' },
      { label: { vi: 'Lĩnh vực', en: 'Domain' }, value: 'Supply Chain AI' },
    ],
  },
  {
    id: 'rag-drafting-ai',
    code: '02',
    name: 'RagDraftingAI',
    image: './images/project-rag-drafting.png',
    roleBadge: 'Team Lead · AI Engineer · BE · DevOps',
    category: {
      vi: 'AI Agent Soạn thảo Văn bản Pháp lý',
      en: 'Autonomous Legal Drafting AI Agent',
    },
    summary: {
      vi: 'AI Agent tự hành kết hợp truy xuất RAG để đối chiếu điều khoản quy chuẩn và tự động soạn thảo văn bản pháp lý chuẩn hóa.',
      en: 'An autonomous AI Agent combining RAG retrieval with standardized formatting to draft reliable legal documents.',
    },
    architectureNote: {
      vi: 'Đảm nhận vai trò Team Lead kiêm AI/Backend/DevOps: thiết kế tác tử đa bước, kho vector pháp quy và dịch vụ FastAPI bất đồng bộ.',
      en: 'Owned Team Lead, AI, Backend, and DevOps execution: multi-step agent loop, statutory vector store, and async FastAPI delivery.',
    },
    tech: ['Python', 'RAG', 'AI Agent', 'FastAPI'],
    githubUrl: 'https://github.com/capkimkhanh2k5/RagDraftingAI',
    centroid: [3.2, 1.4, -0.4],
    accent: 'champagne',
    pipeline: [
      { stage: '01', label: { vi: 'Yêu cầu Pháp lý', en: 'Legal Brief' }, detail: 'Prompt Spec' },
      { stage: '02', label: { vi: 'Truy xuất Điều khoản', en: 'Clause RAG' }, detail: 'Law Lookup' },
      { stage: '03', label: { vi: 'Agent Soạn thảo', en: 'Drafting Agent' }, detail: 'Multi-Step' },
      { stage: '04', label: { vi: 'Văn bản Chuẩn hóa', en: 'Formatted Doc' }, detail: 'Standard Spec' },
    ],
    metrics: [
      { label: { vi: 'Vai trò', en: 'Roles' }, value: 'Lead · AI · BE · DevOps' },
      { label: { vi: 'Backend', en: 'Backend' }, value: 'FastAPI Async' },
    ],
  },
  {
    id: 'danasea-pbl6',
    code: '03',
    name: 'DANASEA · PBL6',
    image: './images/project-danasea.png',
    roleBadge: 'Team Lead · AI Engineer · BE · DevOps',
    category: {
      vi: 'Nền tảng Du lịch Biển & AI Agent',
      en: 'Clean-Architecture Marine Tourism + AI',
    },
    summary: {
      vi: 'Nền tảng đặt dịch vụ du lịch biển Đà Nẵng phát triển theo Clean Architecture với Java Spring Boot, React và trợ lý AI Agent.',
      en: 'A Da Nang marine tourism booking platform engineered with Clean Architecture, Java Spring Boot, React, and AI Agent support.',
    },
    architectureNote: {
      vi: 'Điều phối nhóm và trực tiếp thiết kế Clean Architecture trên Spring Boot, tích hợp AI Agent gợi ý lịch trình cùng hạ tầng MySQL/Docker.',
      en: 'Led team execution across Spring Boot Clean Architecture, integrated AI concierge agent, and MySQL/Docker deployment.',
    },
    tech: ['Java', 'Spring Boot', 'React', 'MySQL', 'AI Agent'],
    githubUrl: 'https://github.com/capkimkhanh2k5/PBL6_HTTT',
    centroid: [0.1, 1.8, 1.9],
    accent: 'gold',
    pipeline: [
      { stage: '01', label: { vi: 'Hành trình Du khách', en: 'Traveler Intent' }, detail: 'React UI' },
      { stage: '02', label: { vi: 'Trợ lý AI Agent', en: 'AI Concierge' }, detail: 'Smart Guide' },
      { stage: '03', label: { vi: 'Lõi Spring Boot', en: 'Clean Core' }, detail: 'Java Domain' },
      { stage: '04', label: { vi: 'Đặt chỗ MySQL', en: 'Booking DB' }, detail: 'ACID Safe' },
    ],
    metrics: [
      { label: { vi: 'Vai trò', en: 'Roles' }, value: 'Lead · AI · BE · DevOps' },
      { label: { vi: 'Địa điểm', en: 'Region' }, value: 'Da Nang · PBL6' },
    ],
  },
];
