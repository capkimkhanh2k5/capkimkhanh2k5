export type Language = 'vi' | 'en';

export interface LocalizedText {
  vi: string;
  en: string;
}

export interface PersonalPhoto {
  id: string;
  src: string;
  objectPosition: string;
  tag: LocalizedText;
  caption: LocalizedText;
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
  title: LocalizedText;
  description: LocalizedText;
  stack: string[];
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
    src: './personal-photos/web/khanh-dalat-sunrise.jpg',
    objectPosition: 'object-[48%_28%]',
    tag: { vi: '2005 · TẦM NHÌN', en: '2005 · CLARITY' },
    caption: {
      vi: 'Giữ kỷ luật bền bỉ từ những giờ đầu tiên mỗi ngày để biến mục tiêu lớn thành hiện thực.',
      en: 'Starting every morning with steady discipline and a clear roadmap for ambitious engineering.',
    },
  },
  {
    id: 'photo-dome',
    src: './personal-photos/web/khanh-artichoke-dome.jpg',
    objectPosition: 'object-[54%_22%]',
    tag: { vi: 'AI ENGINEER · DUT', en: 'AI ENGINEER · DUT' },
    caption: {
      vi: 'Theo đuổi AI thực chiến — gắn kết mô hình thông minh với kiến trúc hệ thống vững chắc.',
      en: 'Pursuing practical AI engineering — connecting intelligent models with resilient system architecture.',
    },
  },
  {
    id: 'photo-motion',
    src: './personal-photos/web/khanh-street-motion.jpg',
    objectPosition: 'object-[56%_20%]',
    tag: { vi: 'TEAM LEAD · DEVOPS', en: 'TEAM LEAD · DEVOPS' },
    caption: {
      vi: 'Luôn tiến về phía trước giữa nhịp đổi mới liên tục, đảm nhận trọn vẹn từ AI đến hạ tầng.',
      en: 'Moving with purpose through rapid technological shifts, owning delivery from AI core to DevOps.',
    },
  },
  {
    id: 'photo-horizon',
    src: './personal-photos/web/khanh-tower-backview.jpg',
    objectPosition: 'object-[54%_24%]',
    tag: { vi: 'DỰ KIẾN 2027', en: 'CLASS OF 2027' },
    caption: {
      vi: 'Hướng tới cột mốc kỹ sư 2027 tại Bách khoa Đà Nẵng cùng khát vọng tạo sản phẩm có giá trị thật.',
      en: 'Building toward 2027 graduation at DUT with a commitment to high-impact production software.',
    },
  },
];

export const EXPERTISE_PILLARS: ExpertisePillar[] = [
  {
    id: 'ai-core',
    number: '01',
    title: {
      vi: 'Trí tuệ RAG & Tác tử AI Tự hành',
      en: 'RAG Systems & Autonomous Agents',
    },
    description: {
      vi: 'Thiết kế pipeline RAG truy xuất ngữ nghĩa chính xác từ dữ liệu doanh nghiệp và điều phối AI Agent đa bước phục vụ tự động hóa nghiệp vụ.',
      en: 'Engineering domain-grounded semantic retrieval pipelines and multi-step Autonomous AI Agents built for real business accuracy.',
    },
    stack: ['PyTorch', 'TensorFlow', 'RAG Architecture', 'AI Agents', 'Vector Search'],
  },
  {
    id: 'backend-core',
    number: '02',
    title: {
      vi: 'Team Lead & Kiến trúc Backend Thực chiến',
      en: 'Team Leadership & Production Backends',
    },
    description: {
      vi: 'Dẫn dắt đội ngũ từ phân tích nghiệp vụ đến triển khai API hiệu năng cao trên FastAPI, Django, Java Spring Boot kết hợp React & Next.js.',
      en: 'Leading cross-functional teams from architecture design to scalable APIs in FastAPI, Django, Spring Boot, React, and Next.js.',
    },
    stack: ['Team Lead', 'Python', 'FastAPI', 'Django', 'Java Spring Boot', 'TypeScript', 'React'],
  },
  {
    id: 'infra-core',
    number: '03',
    title: {
      vi: 'DevOps, Dữ liệu & Hạ tầng Cloud',
      en: 'DevOps, Data & Cloud Delivery',
    },
    description: {
      vi: 'Tổ chức dữ liệu đa mô hình trên PostgreSQL, MySQL, MongoDB, Redis và tự động hóa đóng gói, CI/CD qua Docker, Google Cloud (GCP) và Nginx.',
      en: 'Operating multi-engine data layers across PostgreSQL, MySQL, MongoDB, and Redis with automated Docker, GCP, and Nginx pipelines.',
    },
    stack: ['Docker', 'GCP', 'GitHub Actions', 'Nginx', 'PostgreSQL', 'Redis', 'Linux'],
  },
];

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
  {
    id: 'jobio',
    code: '04',
    name: 'JOBIO',
    image: './images/project-jobio.png',
    roleBadge: 'Team Lead · AI Engineer · BE · DevOps',
    category: {
      vi: 'Nền tảng Tuyển dụng & Theo dõi Ứng viên',
      en: 'Intelligent Recruitment & ATS Platform',
    },
    summary: {
      vi: 'Hệ thống tuyển dụng thông minh và quản trị quy trình ứng viên xây dựng với Python/Django, React và PostgreSQL.',
      en: 'An intelligent recruitment and candidate tracking platform powered by Python/Django, React, and PostgreSQL.',
    },
    architectureNote: {
      vi: 'Phụ trách Team Lead, kiến trúc Django/PostgreSQL, tích hợp luồng sàng lọc thông minh và vận hành triển khai hệ thống.',
      en: 'Directed team delivery across Django/PostgreSQL backend, intelligent candidate matching logic, and DevOps setup.',
    },
    tech: ['Python', 'Django', 'React', 'PostgreSQL'],
    githubUrl: 'https://github.com/capkimkhanh2k5/JOBIO',
    centroid: [-2.4, -1.3, -1.2],
    accent: 'champagne',
    pipeline: [
      { stage: '01', label: { vi: 'Hồ sơ Ứng viên', en: 'Candidate CV' }, detail: 'Structured Profile' },
      { stage: '02', label: { vi: 'Động cơ Django', en: 'Django Core' }, detail: 'Smart Matching' },
      { stage: '03', label: { vi: 'Lưu trữ PostgreSQL', en: 'PostgreSQL' }, detail: 'Fast Query' },
      { stage: '04', label: { vi: 'Giao diện Tuyển dụng', en: 'Recruiter UI' }, detail: 'React App' },
    ],
    metrics: [
      { label: { vi: 'Vai trò', en: 'Roles' }, value: 'Lead · AI · BE · DevOps' },
      { label: { vi: 'Cơ sở dữ liệu', en: 'Database' }, value: 'PostgreSQL' },
    ],
  },
  {
    id: 'lap3t',
    code: '05',
    name: 'Lap3T E-Commerce',
    image: './images/project-lap3t.png',
    roleBadge: 'Team Lead · AI Engineer · BE · DevOps',
    category: {
      vi: 'Thương mại điện tử Bán lẻ Laptop',
      en: 'Laptop Retail & Order Engine',
    },
    summary: {
      vi: 'Nền tảng thương mại điện tử chuyên biệt cho bán lẻ laptop với quy trình xử lý đơn hàng và đồng bộ tồn kho chặt chẽ.',
      en: 'A specialized laptop retail e-commerce system featuring transactional order workflows and real-time inventory control.',
    },
    architectureNote: {
      vi: 'Dẫn dắt nhóm và thiết kế luồng xử lý đơn hàng, đồng bộ tồn kho MySQL và vận hành hệ thống thương mại điện tử hoàn chỉnh.',
      en: 'Led engineering execution for transactional order state machines, SKU inventory synchronization, and deployment.',
    },
    tech: ['Java', 'Spring Boot', 'MySQL', 'Bootstrap'],
    githubUrl: 'https://github.com/capkimkhanh2k5?tab=repositories',
    centroid: [2.6, -1.4, 1.1],
    accent: 'gold',
    pipeline: [
      { stage: '01', label: { vi: 'Tìm kiếm Cấu hình', en: 'SKU Search' }, detail: 'Hardware Filter' },
      { stage: '02', label: { vi: 'Kiểm soát Tồn kho', en: 'Stock Guard' }, detail: 'Inventory Sync' },
      { stage: '03', label: { vi: 'Xử lý Đơn Spring', en: 'Order Core' }, detail: 'State Machine' },
      { stage: '04', label: { vi: 'Sổ cái MySQL', en: 'MySQL DB' }, detail: 'Order Ledger' },
    ],
    metrics: [
      { label: { vi: 'Vai trò', en: 'Roles' }, value: 'Lead · AI · BE · DevOps' },
      { label: { vi: 'Nghiệp vụ', en: 'Workflow' }, value: 'Order & Stock' },
    ],
  },
];
