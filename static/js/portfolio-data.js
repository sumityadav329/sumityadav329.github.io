export const RESUME_PDF_URL = '/assets/aistudio/sumit-yadav-resume-one-page_78495d85.pdf';
export const RESUME_DOWNLOAD_NAME = 'Sumit_Yadav_Resume.pdf';

export const PROFILE = {
  name: 'Sumit Yadav',
  shortTitle: 'Computer Vision, AI/ML & Full-Stack Systems Engineer',
  location: 'Sector 48, Gurugram, India',
  phone: '+91 9807036956',
  email: 'sumityadav329@gmail.com',
  linkedin: 'https://linkedin.com/in/sumityadav329',
  github: 'https://github.com/sumityadav329',
  summary:
    'Computer Vision, AI/ML and Full-Stack Software Engineer developing industrial inspection and enterprise operations systems. Led a team developing Nordic Vision inspection platforms and model-training tools.',
  highlights: [
    { value: 'Nordic Vision', label: 'Led inspection & model-trainer team' },
    { value: 'ERP · MES · E-QMS', label: 'Enterprise manufacturing suite' },
    { value: 'GenICam + PLC', label: 'Industrial camera & factory automation' }
  ]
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
  },
  {
    company: 'Annakut Biscuit',
    role: 'Supervisor Warehouse',
    location: 'India',
    period: 'Apr 2017 – June 2019',
    points: [
      {
        lead: 'Operations Efficiency',
        text: 'Supervised carton arrangement and inventory classification, improving organization efficiency by 15%.'
      }
    ]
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
    title: 'Data Science Masters',
    institution: 'Physics Wallah',
    year: '2023',
    type: 'Certification'
  }
];

export const PROJECTS = [
  {
    id: 'nordic-vision',
    screenMode: 'vision',
    category: 'vision',
    categoryLabel: 'Computer Vision',
    title: 'Nordic Vision (NOVM), Monolithic & Model Trainer',
    summary:
      'Industrial visual inspection suite covering dataset preparation, PatchCore anomaly-detection model training, surface-defect and dimensional inspection, and real-time GenICam camera and PLC integration.',
    stack: ['PatchCore', 'PyTorch', 'Anomalib', 'ONNX Runtime', 'OpenCV', 'PySide6', 'GenICam', 'PLCs'],
    link: null,
    linkLabel: null
  },
  {
    id: 'nordic-erp',
    screenMode: 'erp',
    category: 'enterprise',
    categoryLabel: 'Enterprise Systems',
    title: 'Nordic ERP, MES & E-QMS',
    summary:
      'Unified enterprise platform supporting business operations, manufacturing execution, quality inspection tasks, multi-stage approvals, and controlled engineering document workflows.',
    stack: ['FastAPI', 'React', 'Vue.js', 'NestJS', 'PostgreSQL', 'SQLAlchemy', 'Alembic', 'JWT'],
    link: null,
    linkLabel: null
  },
  {
    id: 'nordic-os',
    screenMode: 'nordic-os',
    category: 'enterprise',
    categoryLabel: 'Enterprise Systems',
    title: 'BUSY-Nordic ONE & Nordic OS',
    summary:
      'Automated BUSY-Nordic ONE accounting synchronization bridge paired with Nordic OS, an internal company operations platform unifying engineering, finance, and quality workflows.',
    stack: ['TypeScript', 'Node.js', 'FastAPI', 'Redis', 'MinIO', 'Docker', 'WebSockets', 'REST APIs'],
    link: null,
    linkLabel: null
  },
  {
    id: 'ai-recommender',
    screenMode: 'ai-recommender',
    category: 'ai',
    categoryLabel: 'AI & Data',
    title: 'AI Chatbot & Recommender Engine',
    summary:
      'NLP/GPT conversational assistant and collaborative filtering recommendation engine built from scratch in Python and deployed with Streamlit, Docker, and Render.',
    stack: ['Python', 'NLP', 'GenAI', 'LLMs', 'Streamlit', 'Docker', 'Render'],
    link: 'https://github.com/sumityadav329',
    linkLabel: 'View on GitHub'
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
