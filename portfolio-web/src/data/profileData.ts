export type Language = 'vi' | 'en';

export interface LocalizedText {
  vi: string;
  en: string;
}

export interface ProjectCluster {
  id: string;
  code: string;
  name: string;
  image: string;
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
  heroImage: './images/hero-ai-architect.png',
  role: {
    vi: 'Kỹ sư Phần mềm & Trí tuệ Nhân tạo',
    en: 'Software & AI Engineer',
  },
  university: {
    vi: 'Trường Đại học Bách khoa - Đại học Đà Nẵng (DUT)',
    en: 'Da Nang University of Science and Technology (DUT)',
  },
  location: {
    vi: 'Đà Nẵng, Việt Nam',
    en: 'Da Nang, Vietnam',
  },
  email: 'capkimkhanh@gmail.com',
  githubUrl: 'https://github.com/capkimkhanh2k5',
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

export const EXPERTISE_PILLARS: ExpertisePillar[] = [
  {
    id: 'ai-core',
    number: '01',
    title: {
      vi: 'Trí tuệ RAG & Tác tử AI Tự hành',
      en: 'RAG Systems & Autonomous Agents',
    },
    description: {
      vi: 'Thiết kế pipeline truy xuất ngữ nghĩa chính xác từ dữ liệu doanh nghiệp và điều phối AI Agent đa bước phục vụ tự động hóa nghiệp vụ.',
      en: 'Engineering domain-grounded semantic retrieval pipelines and multi-step Autonomous AI Agents built for real business accuracy.',
    },
    stack: ['PyTorch', 'TensorFlow', 'RAG Architecture', 'AI Agents', 'Vector Search'],
  },
  {
    id: 'backend-core',
    number: '02',
    title: {
      vi: 'Kiến trúc Backend & Sản phẩm Full-Stack',
      en: 'Production Backend & Web Craft',
    },
    description: {
      vi: 'Đưa mô hình AI vận hành ổn định trong hệ thống lớn qua FastAPI, Django, Java Spring Boot kết hợp giao diện React & Next.js mượt mà.',
      en: 'Turning AI prototypes into scalable services using FastAPI, Django, and Java Spring Boot paired with clean TypeScript React apps.',
    },
    stack: ['Python', 'FastAPI', 'Django', 'Java Spring Boot', 'TypeScript', 'React', 'Next.js'],
  },
  {
    id: 'infra-core',
    number: '03',
    title: {
      vi: 'Dữ liệu Đa mô hình & Hạ tầng Cloud',
      en: 'Data Engines & Cloud Delivery',
    },
    description: {
      vi: 'Tổ chức dữ liệu tin cậy với PostgreSQL, MySQL, MongoDB, Redis và tự động hóa triển khai qua Docker, Google Cloud (GCP) và GitHub Actions.',
      en: 'Reliable data modeling across PostgreSQL, MySQL, MongoDB, and Redis with containerized deployments on Docker, GCP, and Nginx.',
    },
    stack: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Docker', 'GCP', 'Nginx'],
  },
];

export const PROJECT_CLUSTERS: ProjectCluster[] = [
  {
    id: 'trade-rag',
    code: '01',
    name: 'TRADE RAG',
    image: './images/project-trade-rag.png',
    category: {
      vi: 'Hệ thống RAG Chuỗi cung ứng & ERPNext',
      en: 'Enterprise Supply-Chain RAG + ERPNext',
    },
    summary: {
      vi: 'Hệ thống RAG kết nối trực tiếp với ERPNext, giúp tối ưu vận hành chuỗi cung ứng và tự động hóa tra cứu chứng từ xuất nhập khẩu.',
      en: 'An AI-powered RAG system integrated directly with ERPNext to optimize supply chains and automate trade document queries.',
    },
    architectureNote: {
      vi: 'Đồng bộ chứng từ ERPNext theo thời gian thực vào kho vector và phục vụ truy vấn ngữ cảnh tốc độ cao qua FastAPI.',
      en: 'Synchronizes live ERPNext records into semantic chunks served through a low-latency FastAPI retrieval engine.',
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
      { label: { vi: 'Tích hợp lõi', en: 'Core Bridge' }, value: 'ERPNext × FastAPI' },
      { label: { vi: 'Lĩnh vực', en: 'Domain' }, value: 'Supply Chain AI' },
    ],
  },
  {
    id: 'rag-drafting-ai',
    code: '02',
    name: 'RagDraftingAI',
    image: './images/project-rag-drafting.png',
    category: {
      vi: 'AI Agent Soạn thảo Văn bản Pháp lý',
      en: 'Autonomous Legal Drafting AI Agent',
    },
    summary: {
      vi: 'AI Agent tự hành kết hợp truy xuất RAG để đối chiếu điều khoản quy chuẩn và tự động soạn thảo văn bản pháp lý chuẩn hóa.',
      en: 'An autonomous AI Agent combining RAG retrieval with standardized formatting to draft reliable legal documents.',
    },
    architectureNote: {
      vi: 'Tách bạch bước lập dàn ý, đối chiếu quy chuẩn pháp luật qua RAG và định dạng văn bản chuẩn xác trên backend FastAPI.',
      en: 'Separates legal clause planning, statutory RAG grounding, and deterministic template generation inside FastAPI.',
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
      { label: { vi: 'Kiến trúc', en: 'Architecture' }, value: 'Autonomous Agent' },
      { label: { vi: 'Backend', en: 'Backend' }, value: 'FastAPI Async' },
    ],
  },
  {
    id: 'danasea-pbl6',
    code: '03',
    name: 'DANASEA · PBL6',
    image: './images/project-danasea.png',
    category: {
      vi: 'Nền tảng Du lịch Biển & AI Agent',
      en: 'Clean-Architecture Marine Tourism + AI',
    },
    summary: {
      vi: 'Nền tảng đặt dịch vụ du lịch biển Đà Nẵng phát triển theo Clean Architecture với Java Spring Boot, React và trợ lý AI Agent.',
      en: 'A Da Nang marine tourism booking platform engineered with Clean Architecture, Java Spring Boot, React, and AI Agent support.',
    },
    architectureNote: {
      vi: 'Bảo vệ chặt chẽ Domain Core bằng Clean Architecture, cho phép AI Agent tư vấn lịch trình song hành cùng giao dịch đặt chỗ MySQL an toàn.',
      en: 'Enforces Clean Architecture domain boundaries alongside transactional MySQL bookings and an AI travel concierge.',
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
      { label: { vi: 'Thiết kế', en: 'Pattern' }, value: 'Clean Architecture' },
      { label: { vi: 'Địa điểm', en: 'Region' }, value: 'Da Nang · PBL6' },
    ],
  },
  {
    id: 'jobio',
    code: '04',
    name: 'JOBIO',
    image: './images/project-jobio.png',
    category: {
      vi: 'Nền tảng Tuyển dụng & Theo dõi Ứng viên',
      en: 'Intelligent Recruitment & ATS Platform',
    },
    summary: {
      vi: 'Hệ thống tuyển dụng thông minh và quản trị quy trình ứng viên xây dựng với Python/Django, React và PostgreSQL.',
      en: 'An intelligent recruitment and candidate tracking platform powered by Python/Django, React, and PostgreSQL.',
    },
    architectureNote: {
      vi: 'Tối ưu luồng sàng lọc ứng viên, đánh giá mức độ phù hợp và quản trị pipeline tuyển dụng trên nền dữ liệu PostgreSQL.',
      en: 'Streamlines candidate scoring, pipeline stage tracking, and recruiter workflows on Django and PostgreSQL.',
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
      { label: { vi: 'Backend', en: 'Backend' }, value: 'Python / Django' },
      { label: { vi: 'Cơ sở dữ liệu', en: 'Database' }, value: 'PostgreSQL' },
    ],
  },
  {
    id: 'lap3t',
    code: '05',
    name: 'Lap3T E-Commerce',
    image: './images/project-lap3t.png',
    category: {
      vi: 'Thương mại điện tử Bán lẻ Laptop',
      en: 'Laptop Retail & Order Engine',
    },
    summary: {
      vi: 'Nền tảng thương mại điện tử chuyên biệt cho bán lẻ laptop với quy trình xử lý đơn hàng và đồng bộ tồn kho chặt chẽ.',
      en: 'A specialized laptop retail e-commerce system featuring transactional order workflows and real-time inventory control.',
    },
    architectureNote: {
      vi: 'Kiểm soát chặt chẽ tồn kho theo từng mã cấu hình phần cứng và trạng thái đơn hàng từ giỏ hàng đến giao nhận.',
      en: 'Maintains SKU-level stock integrity and deterministic order state transitions using Java Spring Boot and MySQL.',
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
      { label: { vi: 'Backend', en: 'Backend' }, value: 'Java Spring Boot' },
      { label: { vi: 'Nghiệp vụ', en: 'Workflow' }, value: 'Order & Stock' },
    ],
  },
];
