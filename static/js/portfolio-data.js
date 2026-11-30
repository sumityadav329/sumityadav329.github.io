export const RESUME_PDF_URL = './static/pdf/Resume_Sumit_Yadav.pdf';
export const RESUME_DOWNLOAD_NAME = 'Sumit_Yadav_Resume.pdf';

// Replace [your-form-id] with your Formspree form ID from https://formspree.io/forms
export const FORMSPREE_ENDPOINT = 'https://formspree.io/f/[your-form-id]';

export const PROFILE = {
  name: 'Sumit Yadav',
  shortTitle: 'Computer Vision, AI/ML & Full-Stack Systems Engineer',
  location: 'Sector 48, Gurugram, India',
  email: 'sumityadav329@gmail.com',
  linkedin: 'https://linkedin.com/in/sumityadav329',
  github: 'https://github.com/sumityadav329',
  summary:
    'Computer Vision, AI/ML and Full-Stack Software Engineer developing industrial inspection and enterprise operations systems. Led a team developing Nordic Vision inspection platforms and model-training tools.'
};

export const EXPERIENCE = [
  {
    company: 'Nordic Design House',
    role: 'Web Developer, AI/ML Developer',
    location: 'Gurugram, India',
    period: 'Apr 2025 – Present',
    points: [
      {
        lead: 'Vision',
        text: 'Led a team developing inspection platforms and model-training tools for anomaly detection, surface-defect and dimensional inspection, and camera/PLC workflows.'
      },
      {
        lead: 'Manufacturing & quality',
        text: 'Developed Nordic ERP, MES and E-QMS for business operations, manufacturing execution, quality tasks, approvals and documents.'
      },
      {
        lead: 'Business systems',
        text: 'Developed BUSY-Nordic ONE accounting integration; developing Nordic OS for internal engineering, finance and quality workflows.'
      }
    ]
  },
  {
    company: 'iNeuron.ai',
    role: 'Open Internship Data Science',
    location: 'Remote',
    period: 'May 2024 – July 2024',
    points: [
      {
        lead: 'Recommendation Engine',
        text: 'Built a recommendation web application from scratch using collaborative filtering techniques, Docker, Python, Streamlit, and Render.'
      }
    ]
  },
  {
    company: 'Servo Home Electricals',
    role: 'Business Analyst',
    location: 'India',
    period: 'Sep 2021 – Nov 2023',
    points: [
      {
        lead: 'E-commerce & Analytics',
        text: 'Managed electrical appliance sales on the Government e-Marketplace (GeM) as E-commerce Head and Business Analyst.'
      }
    ]
  },
  {
    company: 'Cyient Ltd.',
    role: 'Jr. GIS Engineer',
    location: 'India',
    period: 'July 2019 – Dec 2020',
    points: [
      {
        lead: 'Autonomous Driving Data',
        text: 'Processed and annotated geospatial data for autonomous driving speed analytics.'
      }
    ]
  }
];

export const EARLIER_EXPERIENCE = [
  {
    company: 'Annakut Biscuit',
    role: 'Supervisor Warehouse',
    location: 'India',
    period: 'Apr 2017 – June 2019',
    summary: 'Supervised carton arrangement and inventory classification, improving organization efficiency by 15%.'
  }
];

export const EDUCATION = [
  {
    title: 'B.Tech',
    institution: 'Dr. A.P.J. Abdul Kalam Technical University',
    year: '2016',
    type: 'Education'
  },
  {
    title: 'Data Science Program — Physics Wallah (Certification)',
    institution: 'Physics Wallah',
    year: '2023',
    type: 'Certification'
  }
];

export const PROJECTS = [
  {
    id: 'nordic-vision',
    category: 'vision',
    categoryLabel: 'Computer Vision',
    title: 'Nordic Vision (NOVM), Monolithic & Model Trainer',
    nda: true,
    problem:
      'Manual factory-floor visual checks miss micro-surface defects and slow line throughput under tight tolerance windows.',
    built:
      'Led a team building an end-to-end inspection suite with dataset preparation, PatchCore anomaly-detection training, dimensional gauging, and real-time GenICam camera + PLC triggers.',
    outcomes: [
      '[x]% fewer escaped defects',
      '[x] ms ONNX inference',
      '[x] live inspection stations'
    ],
    stack: ['PatchCore', 'PyTorch', 'Anomalib', 'ONNX Runtime', 'OpenCV', 'PySide6', 'GenICam', 'PLCs'],
    link: null,
    linkLabel: null,
    caseStudy: {
      overview:
        'Nordic Vision (NOVM), Monolithic, and the companion Model Trainer form a production industrial visual inspection platform engineered for factory lines where defect classes are rare, lighting shifts, and deterministic PLC handshakes are mandatory.',
      architecture: [
        'Ingests high-resolution frames directly from GenICam industrial cameras with synchronized hardware triggers and deterministic conveyor timing.',
        'Model Trainer guides engineers through ROI cropping, defect-free baseline curation, PatchCore training via PyTorch/Anomalib, threshold calibration, and one-click ONNX export.',
        'Runtime engine executes quantized ONNX Runtime inference alongside OpenCV dimensional gauging inside a PySide6 operator interface wired to PLC pass/reject relays.'
      ],
      challenges: [
        'Eliminated false rejects caused by specular reflection on brushed metal parts using localized anomaly-score heatmaps and calibrated lighting profiles.',
        'Kept inference latency predictable on shop-floor edge workstations by decoupling camera acquisition, GPU/ONNX inference, and PLC I/O onto isolated worker threads.'
      ],
      role: 'Team Lead & Core Computer Vision / Systems Architect'
    }
  },
  {
    id: 'nordic-erp',
    category: 'enterprise',
    categoryLabel: 'Enterprise Systems',
    title: 'Nordic ERP, MES & E-QMS',
    nda: true,
    problem:
      'Disconnected spreadsheets and paper sign-offs fragmented work-order execution, quality traceability, and controlled SOP approvals.',
    built:
      'Architected a unified operations platform linking business planning (ERP), shop-floor execution (MES), and quality approvals & controlled documents (E-QMS) with role-based audit trails.',
    outcomes: [
      '[x] users / [x] shop-floor stations',
      '[x]% faster approval turnaround',
      '[x] controlled QMS workflows'
    ],
    stack: ['FastAPI', 'React', 'Vue.js', 'NestJS', 'PostgreSQL', 'SQLAlchemy', 'Alembic', 'JWT'],
    link: null,
    linkLabel: null,
    caseStudy: {
      overview:
        'A multi-module manufacturing and quality suite unifying Nordic ERP, MES, and E-QMS into a single source of truth from work-order creation through shop-floor lot tracking and controlled document sign-off.',
      architecture: [
        'Modular FastAPI and NestJS services backed by PostgreSQL with SQLAlchemy ORM and versioned Alembic migrations.',
        'Fine-grained JWT role-based access control separating operators, quality engineers, document controllers, and plant leadership.',
        'Interactive React and Vue.js frontends for live lot progression, non-conformance tracking, revision-locked SOPs, and multi-stage approval gates.'
      ],
      challenges: [
        'Designed strict state-machine transitions for E-QMS document revisions and lot quality holds so no batch can advance without verifiable sign-off.',
        'Maintained snappy query performance across dense production history tables through indexed relational schemas and paginated reporting endpoints.'
      ],
      role: 'Full-Stack Systems Developer'
    }
  },
  {
    id: 'nordic-os',
    category: 'enterprise',
    categoryLabel: 'Enterprise Systems',
    title: 'BUSY-Nordic ONE & Nordic OS',
    nda: true,
    problem:
      'Re-entering accounting vouchers and chasing status updates across engineering, finance, and quality created costly reconciliation delays.',
    built:
      'Engineered an automated BUSY-Nordic ONE accounting sync bridge alongside Nordic OS, an internal operations workspace unifying real-time events, files, and cross-team workflows.',
    outcomes: [
      '[x] hrs/wk manual entry saved',
      '[x]% sync reliability',
      '[x] departments unified'
    ],
    stack: ['TypeScript', 'Node.js', 'FastAPI', 'Redis', 'MinIO', 'Docker', 'WebSockets', 'REST APIs'],
    link: null,
    linkLabel: null,
    caseStudy: {
      overview:
        'BUSY-Nordic ONE bridges legacy BUSY accounting data with modern internal operations, while Nordic OS serves as the shared operational hub connecting engineering, finance, and quality teams in real time.',
      architecture: [
        'Idempotent REST/queue synchronization workers with Redis caching and retry queues to keep BUSY accounting ledgers and internal operational records aligned.',
        'WebSocket event streams broadcast live workflow changes to connected clients without polling overhead.',
        'MinIO object storage handles attachments, invoices, and engineering artifacts inside reproducible Docker deployments.'
      ],
      challenges: [
        'Handled schema mismatches and intermittent network drops on external accounting hosts using transactional sync checkpoints and conflict logging.',
        'Designed a clean shared workspace model in Nordic OS so finance, engineering, and quality teams share context without exposing restricted views.'
      ],
      role: 'Full-Stack & Integration Engineer'
    }
  },
  {
    id: 'ai-recommender',
    category: 'ai',
    categoryLabel: 'AI & Data',
    title: 'AI Chatbot & Recommender Engine',
    nda: false,
    problem:
      'Static catalog filters fail to capture user intent or surface relevant items when browsing large unstructured collections.',
    built:
      'Built a collaborative filtering recommendation engine and NLP/GPT conversational assistant from scratch in Python, containerized with Docker and deployed on Streamlit + Render.',
    outcomes: [
      '[x]% top-K match relevance',
      '[x] ms median recommendation latency',
      '[x] items indexed'
    ],
    stack: ['Python', 'NLP', 'GenAI', 'LLMs', 'Streamlit', 'Docker', 'Render'],
    link: 'https://github.com/sumityadav329',
    linkLabel: 'View on GitHub',
    caseStudy: {
      overview:
        'Combines matrix-based collaborative filtering with an NLP/GPT conversational assistant so users can discover relevant items through both historical similarity patterns and natural-language queries.',
      architecture: [
        'Precomputed user-item similarity matrices in Python for fast top-K candidate retrieval without heavy runtime compute.',
        'LLM-backed conversational layer interprets natural-language constraints and blends semantic preferences with collaborative scores.',
        'Packaged in a lightweight Docker image with a Streamlit web interface and automated Render deployment.'
      ],
      challenges: [
        'Addressed cold-start sparsity by blending popularity/content priors with collaborative similarity when user interaction history is limited.',
        'Optimized container size and model artifact loading so cloud deployments start cleanly within constrained free/starter memory limits.'
      ],
      role: 'Data Science & ML Developer'
    }
  }
];

export const SKILL_CATEGORIES = [
  {
    id: 'languages',
    title: 'Languages',
    items: ['Python', 'TypeScript', 'JavaScript', 'SQL', 'C/C++']
  },
  {
    id: 'vision-ai',
    title: 'Computer Vision & AI/ML',
    items: [
      'PatchCore Anomaly Detection',
      'PyTorch',
      'Anomalib',
      'ONNX Runtime',
      'OpenCV',
      'Deep Learning',
      'NLP',
      'GenAI',
      'LLMs',
      'MLOps'
    ]
  },
  {
    id: 'backend-web',
    title: 'Backend & Web',
    items: [
      'FastAPI',
      'React',
      'Vue.js',
      'NestJS',
      'Node.js',
      'Streamlit',
      'PySide6',
      'SQLAlchemy',
      'Alembic'
    ]
  },
  {
    id: 'databases-devops',
    title: 'Databases & DevOps',
    items: [
      'PostgreSQL',
      'Redis',
      'SQLite',
      'MinIO',
      'Docker',
      'Azure',
      'AWS',
      'Git',
      'CI/CD GitHub Actions'
    ]
  },
  {
    id: 'hardware',
    title: 'Hardware & Protocols',
    items: ['GenICam Industrial Cameras', 'PLCs', 'WebSockets', 'REST APIs', 'JWT']
  }
];

export const RADAR_SKILLS = [
  { name: 'Vision / AI', value: 0.95 },
  { name: 'Python / C++', value: 0.94 },
  { name: 'Full-Stack', value: 0.90 },
  { name: 'ERP / MES', value: 0.88 },
  { name: 'DevOps', value: 0.84 },
  { name: 'PLC / Cam', value: 0.86 }
];
