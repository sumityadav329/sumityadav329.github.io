export const RESUME_PDF_URL = './static/pdf/Resume_Sumit_Yadav.pdf';
export const RESUME_DOWNLOAD_NAME = 'Sumit_Yadav_Resume.pdf';

// Contact form backend. Create a form at https://formspree.io and paste its ID here,
// e.g. 'https://formspree.io/f/xyzabcd'. While the placeholder is in place the form
// falls back to opening the visitor's email client.
export const FORMSPREE_ENDPOINT = 'https://formspree.io/f/[your-form-id]';

export const PROFILE = {
  name: 'Sumit Yadav',
  shortTitle: 'Computer Vision, AI/ML & Full-Stack Systems Engineer',
  location: 'Sector 48, Gurugram, India',
  email: 'sumityadav329@gmail.com',
  linkedin: 'https://linkedin.com/in/sumityadav329',
  github: 'https://github.com/sumityadav329'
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

// Shown as a single collapsed "Earlier experience" line under the timeline.
export const EARLIER_EXPERIENCE = [
  {
    company: 'Annakut Biscuit',
    role: 'Warehouse Supervisor',
    period: 'Apr 2017 – June 2019',
    text: 'Inventory classification and warehouse operations.'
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
    type: 'Certification',
    hideMeta: true
  }
];

/*
 * Mini case studies. Every value in [square brackets] is a placeholder to fill in.
 * Card:  problem (1 line) → built (2 lines) → outcomes (2–3 chips) → stack → links
 * Modal: details.sections (longer write-up)
 */
export const PROJECTS = [
  {
    id: 'nordic-vision',
    category: 'vision',
    categoryLabel: 'Computer Vision',
    title: 'Nordic Vision (NOVM), Monolithic & Model Trainer',
    problem: 'Manual visual inspection let surface defects escape to customers and could not keep pace with line speed.',
    built:
      'A no-code PatchCore model trainer plus a real-time inspection runtime for surface-defect and dimensional checks, wired to GenICam cameras and PLC reject outputs.',
    outcomes: ['[x]% fewer escaped defects', '11 ms PatchCore inference', '[x] stations live'],
    stack: ['PatchCore', 'PyTorch', 'Anomalib', 'ONNX Runtime', 'OpenCV', 'PySide6', 'GenICam', 'PLCs'],
    links: [],
    nda: true,
    details: {
      role: 'Team lead · vision architecture, model training pipeline, runtime integration',
      sections: [
        {
          heading: 'Context',
          body: 'Factory lines at [client / plant type] relied on operators to spot surface defects on [part type] at [x] parts per minute. Escapes were caught downstream or by the customer.'
        },
        {
          heading: 'What I built',
          body: 'A trainer that lets quality engineers collect good-part images, train a PatchCore anomaly model and export it to ONNX without writing code; and a PySide6 runtime that grabs frames from GenICam cameras, runs inference, overlays heatmaps and drives PLC reject outputs.'
        },
        {
          heading: 'Architecture',
          body: 'GenICam acquisition → preprocessing (OpenCV) → PatchCore / ONNX Runtime inference → threshold + dimensional gauging → PLC signal and image archive. Models are versioned per product so a line changeover swaps models automatically.'
        },
        {
          heading: 'Results',
          body: '[x]% reduction in escaped defects, [x] ms end-to-end cycle per part, deployed on [x] stations across [x] lines. False-reject rate held at [x]%.'
        }
      ]
    }
  },
  {
    id: 'nordic-erp',
    category: 'enterprise',
    categoryLabel: 'Enterprise Systems',
    title: 'Nordic ERP, MES & E-QMS',
    problem: 'Work orders, shop-floor execution and quality approvals lived in disconnected spreadsheets and paper.',
    built:
      'One role-based platform for operations, manufacturing execution, quality inspections, multi-stage approvals and controlled engineering documents.',
    outcomes: ['[x] daily users', '[x]% faster approvals', '[x] modules in production'],
    stack: ['FastAPI', 'React', 'Vue.js', 'NestJS', 'PostgreSQL', 'SQLAlchemy', 'Alembic', 'JWT'],
    links: [],
    nda: true,
    details: {
      role: 'Full-stack developer · backend services, data model, approval workflows',
      sections: [
        {
          heading: 'Context',
          body: 'Operations, production and quality teams each kept their own records, so a lot could not be traced from order to inspection to dispatch.'
        },
        {
          heading: 'What I built',
          body: 'FastAPI and NestJS services over PostgreSQL with Alembic migrations, React/Vue front ends, JWT auth with role-based permissions, configurable multi-stage approvals and a controlled-document register with revision history.'
        },
        {
          heading: 'Architecture',
          body: 'ERP (orders, inventory) → MES (work orders, routing, operator logs) → E-QMS (inspection tasks, NCRs, approvals, documents). Shared lot and part identifiers make every record traceable end to end.'
        },
        {
          heading: 'Results',
          body: '[x] users across [x] departments, approval turnaround cut from [x] days to [x] hours, [x] paper forms retired.'
        }
      ]
    }
  },
  {
    id: 'nordic-os',
    category: 'enterprise',
    categoryLabel: 'Enterprise Systems',
    title: 'BUSY-Nordic ONE & Nordic OS',
    problem: 'Finance re-keyed vouchers between BUSY accounting and internal tools, causing delays and mismatches.',
    built:
      'An automated BUSY ↔ Nordic ONE accounting sync bridge, plus Nordic OS, an internal platform joining engineering, finance and quality workflows.',
    outcomes: ['[x] vouchers synced / month', '[x] hrs saved / week', '[x]% fewer mismatches'],
    stack: ['TypeScript', 'Node.js', 'FastAPI', 'Redis', 'MinIO', 'Docker', 'WebSockets', 'REST APIs'],
    links: [],
    nda: true,
    details: {
      role: 'Developer · integration design, sync engine, internal platform',
      sections: [
        {
          heading: 'Context',
          body: 'Accounting data in BUSY had to be copied by hand into internal systems, and engineering and quality teams worked from separate tools.'
        },
        {
          heading: 'What I built',
          body: 'A Node.js/TypeScript sync service with Redis-backed queues and retries that mirrors masters and vouchers between BUSY and Nordic ONE, and Nordic OS, a Dockerised internal platform with live WebSocket updates and MinIO file storage.'
        },
        {
          heading: 'Architecture',
          body: 'BUSY → change capture → Redis queue → Nordic ONE API (idempotent upserts) → WebSocket events to Nordic OS modules for engineering, finance and quality.'
        },
        {
          heading: 'Results',
          body: '[x] records synced per month with [x]% reconciliation accuracy, [x] hours of manual entry removed per week.'
        }
      ]
    }
  },
  {
    id: 'ai-recommender',
    category: 'ai',
    categoryLabel: 'AI & Data',
    title: 'AI Chatbot & Recommender Engine',
    problem: 'Users needed relevant suggestions and quick answers without browsing a large catalogue.',
    built:
      'A collaborative-filtering recommender and an NLP/GPT chat assistant, built from scratch in Python and shipped with Streamlit, Docker and Render.',
    outcomes: ['[x] ms top-K response', '[x] items indexed', '[x]% precision@10'],
    stack: ['Python', 'NLP', 'GenAI', 'LLMs', 'Streamlit', 'Docker', 'Render'],
    links: [{ label: 'View on GitHub', href: 'https://github.com/sumityadav329' }],
    nda: false,
    details: {
      role: 'Solo project · data pipeline, models, deployment',
      sections: [
        {
          heading: 'Context',
          body: 'Built during the iNeuron.ai data science internship to explore end-to-end recommender and assistant systems.'
        },
        {
          heading: 'What I built',
          body: 'A user–item similarity model with collaborative filtering, a ranking layer, and an LLM-backed chat assistant that answers questions about recommendations. Packaged as a Streamlit app in Docker and deployed on Render.'
        },
        {
          heading: 'Architecture',
          body: 'Ratings data → similarity matrix → top-K ranker → Streamlit UI; chat queries → prompt + retrieved items → LLM response.'
        },
        {
          heading: 'Results',
          body: '[x] items indexed, [x] ms median response, [x]% precision@10 on a held-out set. Live demo: [demo URL].'
        }
      ]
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
    items: ['FastAPI', 'React', 'Vue.js', 'NestJS', 'Node.js', 'Streamlit', 'PySide6', 'SQLAlchemy', 'Alembic']
  },
  {
    id: 'databases-devops',
    title: 'Databases & DevOps',
    items: ['PostgreSQL', 'Redis', 'SQLite', 'MinIO', 'Docker', 'Azure', 'AWS', 'Git', 'CI/CD GitHub Actions']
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
  { name: 'Full-Stack', value: 0.9 },
  { name: 'ERP / MES', value: 0.88 },
  { name: 'DevOps', value: 0.84 },
  { name: 'PLC / Cam', value: 0.86 }
];
