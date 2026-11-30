import {
  PROFILE,
  EXPERIENCE,
  EDUCATION,
  PROJECTS,
  SKILL_CATEGORIES,
  RADAR_SKILLS,
  RESUME_PDF_URL,
  RESUME_DOWNLOAD_NAME
} from './portfolio-data.js';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/* ==================== LIVE WORKING PROJECT ANIMATIONS (SVG + CSS MOTION) ==================== */

function renderVisionAnimation() {
  return `
    <svg class="proj-anim" viewBox="0 0 440 200" role="img" aria-label="Animated Nordic Vision PatchCore inspection workflow">
      <!-- Industrial conveyor bed -->
      <rect x="18" y="138" width="404" height="16" rx="4" fill="#e5dacb" />
      <line x1="24" y1="146" x2="416" y2="146" stroke="#c8b9a6" stroke-width="2" stroke-dasharray="10 10" class="anim-conveyor" />

      <!-- GenICam Overhead Camera -->
      <rect x="176" y="16" width="88" height="28" rx="6" fill="#1c1917" />
      <rect x="202" y="44" width="36" height="14" rx="3" fill="#44403c" />
      <rect x="194" y="58" width="52" height="5" rx="2" fill="#d45b32" />
      <text x="220" y="34" text-anchor="middle" class="svg-mono-inv">GenICam</text>

      <!-- Optical Scan Cone & Sweeping Laser -->
      <polygon points="196,63 244,63 296,136 144,136" fill="rgba(212, 91, 50, 0.09)" />
      <line x1="158" y1="102" x2="282" y2="102" stroke="#d45b32" stroke-width="2" class="anim-laser" />

      <!-- Inspected Precision Part -->
      <g class="anim-part-shift">
        <rect x="164" y="96" width="112" height="42" rx="7" fill="#faf7f2" stroke="#1c1917" stroke-width="1.6" />
        <circle cx="190" cy="117" r="10" fill="#efe6da" stroke="#78716c" stroke-width="1.2" />
        <circle cx="250" cy="117" r="10" fill="#efe6da" stroke="#78716c" stroke-width="1.2" />
        <!-- PatchCore Anomaly Hotspot -->
        <circle cx="222" cy="112" r="13" fill="rgba(212, 91, 50, 0.32)" class="anim-hotspot" />
        <rect x="210" y="100" width="24" height="24" rx="3" fill="none" stroke="#d45b32" stroke-width="1.6" class="anim-bbox" />
      </g>

      <!-- Signal Pipeline Nodes -->
      <rect x="22" y="24" width="112" height="44" rx="8" fill="#ffffff" stroke="#d9cdbe" />
      <text x="78" y="43" text-anchor="middle" class="svg-title">PatchCore</text>
      <text x="78" y="58" text-anchor="middle" class="svg-mono">ONNX · 11ms</text>

      <rect x="306" y="24" width="112" height="44" rx="8" fill="#ffffff" stroke="#d9cdbe" />
      <text x="362" y="43" text-anchor="middle" class="svg-title">PLC Output</text>
      <text x="362" y="58" text-anchor="middle" class="svg-mono-accent">Defect Routed</text>

      <!-- Signal pulses -->
      <path d="M134 46 L176 32" stroke="#c8b9a6" stroke-width="1.5" fill="none" />
      <path d="M264 32 L306 46" stroke="#c8b9a6" stroke-width="1.5" fill="none" />
      <circle r="3.5" fill="#d45b32" class="anim-packet-v1" />
      <circle r="3.5" fill="#d45b32" class="anim-packet-v2" />

      <text x="220" y="180" text-anchor="middle" class="svg-caption">Surface-Defect Heatmap · Dimensional Tolerance · PLC Trigger</text>
    </svg>
  `;
}

function renderErpAnimation() {
  return `
    <svg class="proj-anim" viewBox="0 0 440 200" role="img" aria-label="Animated Nordic ERP, MES, and E-QMS workflow">
      <!-- Connecting pipeline tracks -->
      <line x1="88" y1="68" x2="352" y2="68" stroke="#d6c8b6" stroke-width="2" />
      <line x1="88" y1="68" x2="352" y2="68" stroke="#d45b32" stroke-width="2" stroke-dasharray="18 246" class="anim-erp-flow" />

      <!-- Stage 1: ERP -->
      <g class="anim-stage-1">
        <rect x="24" y="40" width="96" height="56" rx="10" fill="#ffffff" stroke="#d4c7b7" />
        <text x="72" y="64" text-anchor="middle" class="svg-title">Nordic ERP</text>
        <text x="72" y="81" text-anchor="middle" class="svg-mono">Work Orders</text>
      </g>

      <!-- Stage 2: MES -->
      <g class="anim-stage-2">
        <rect x="172" y="40" width="96" height="56" rx="10" fill="#1c1917" />
        <text x="220" y="64" text-anchor="middle" class="svg-title-inv">MES Floor</text>
        <text x="220" y="81" text-anchor="middle" class="svg-mono-inv">Execution</text>
      </g>

      <!-- Stage 3: E-QMS -->
      <g class="anim-stage-3">
        <rect x="320" y="40" width="96" height="56" rx="10" fill="#ffffff" stroke="#d45b32" stroke-width="1.5" />
        <text x="368" y="64" text-anchor="middle" class="svg-title">E-QMS</text>
        <text x="368" y="81" text-anchor="middle" class="svg-mono-accent">Approvals</text>
      </g>

      <!-- Live animated batch progress bars -->
      <rect x="32" y="118" width="376" height="44" rx="8" fill="#ffffff" stroke="#e2d7c8" />
      <text x="48" y="136" class="svg-mono">LOT-204 · Quality Gate</text>
      <text x="392" y="136" text-anchor="end" class="svg-mono-accent">Approved</text>
      <rect x="48" y="145" width="344" height="7" rx="3.5" fill="#efe6da" />
      <rect x="48" y="145" width="290" height="7" rx="3.5" fill="#d45b32" class="anim-bar-grow" />

      <text x="220" y="184" text-anchor="middle" class="svg-caption">Operations · Manufacturing Execution · Controlled Approvals &amp; Docs</text>
    </svg>
  `;
}

function renderNordicOsAnimation() {
  return `
    <svg class="proj-anim" viewBox="0 0 440 200" role="img" aria-label="Animated BUSY-Nordic ONE and Nordic OS synchronization hub">
      <!-- Sync arcs -->
      <path d="M126 88 C165 56, 185 56, 220 88" fill="none" stroke="#d6c8b6" stroke-width="1.8" />
      <path d="M126 88 C165 120, 185 120, 220 88" fill="none" stroke="#d6c8b6" stroke-width="1.8" />
      <path d="M220 88 L314 54" fill="none" stroke="#d6c8b6" stroke-width="1.8" />
      <path d="M220 88 L314 92" fill="none" stroke="#d6c8b6" stroke-width="1.8" />
      <path d="M220 88 L314 130" fill="none" stroke="#d6c8b6" stroke-width="1.8" />

      <!-- Animated bidirectional sync dots -->
      <circle r="4" fill="#d45b32" class="anim-sync-fwd" />
      <circle r="4" fill="#1c1917" class="anim-sync-rev" />
      <circle r="3.5" fill="#d45b32" class="anim-sync-out1" />
      <circle r="3.5" fill="#d45b32" class="anim-sync-out2" />

      <!-- Left: BUSY Accounting -->
      <rect x="24" y="60" width="102" height="56" rx="10" fill="#ffffff" stroke="#d4c7b7" />
      <text x="75" y="84" text-anchor="middle" class="svg-title">BUSY</text>
      <text x="75" y="101" text-anchor="middle" class="svg-mono">Accounting</text>

      <!-- Center: Nordic ONE Bridge -->
      <circle cx="220" cy="88" r="34" fill="#1c1917" />
      <circle cx="220" cy="88" r="41" fill="none" stroke="#d45b32" stroke-width="1.4" stroke-dasharray="6 6" class="anim-spin-slow" />
      <text x="220" y="85" text-anchor="middle" class="svg-title-inv">Nordic</text>
      <text x="220" y="100" text-anchor="middle" class="svg-mono-accent">ONE / OS</text>

      <!-- Right: Internal OS Modules -->
      <rect x="314" y="38" width="102" height="28" rx="7" fill="#ffffff" stroke="#d4c7b7" />
      <text x="365" y="56" text-anchor="middle" class="svg-mono">Engineering</text>

      <rect x="314" y="76" width="102" height="28" rx="7" fill="#ffffff" stroke="#d4c7b7" />
      <text x="365" y="94" text-anchor="middle" class="svg-mono">Finance Sync</text>

      <rect x="314" y="114" width="102" height="28" rx="7" fill="#ffffff" stroke="#d4c7b7" />
      <text x="365" y="132" text-anchor="middle" class="svg-mono">Quality Ops</text>

      <text x="220" y="178" text-anchor="middle" class="svg-caption">Real-Time Accounting Sync · Redis · WebSockets · Internal OS</text>
    </svg>
  `;
}

function renderAiRecommenderAnimation() {
  const cells = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      const delay = ((r * 5 + c) * 0.14).toFixed(2);
      const isStrong = (r + c) % 3 === 0;
      cells.push(
        `<rect x="${30 + c * 28}" y="${36 + r * 26}" width="22" height="20" rx="4" fill="${
          isStrong ? '#d45b32' : '#d6c8b6'
        }" class="anim-cell" style="animation-delay:${delay}s" />`
      );
    }
  }

  return `
    <svg class="proj-anim" viewBox="0 0 440 200" role="img" aria-label="Animated AI Chatbot and Collaborative Filtering Recommender Engine">
      <!-- Left: Similarity Matrix -->
      <text x="30" y="26" class="svg-mono">User-Item Similarity</text>
      ${cells.join('')}

      <!-- Connector Arrow -->
      <line x1="176" y1="88" x2="216" y2="88" stroke="#d45b32" stroke-width="2" />
      <polygon points="214,83 222,88 214,93" fill="#d45b32" />

      <!-- Right: Ranked Top-K + LLM Chat Stream -->
      <rect x="228" y="26" width="186" height="120" rx="10" fill="#1c1917" />
      <text x="244" y="48" class="svg-mono-accent">NLP / GPT · Top-K Match</text>

      <rect x="244" y="60" width="154" height="18" rx="4" fill="#2c2927" />
      <rect x="244" y="60" width="136" height="18" rx="4" fill="rgba(212, 91, 50, 0.72)" class="anim-rank-1" />
      <text x="252" y="73" class="svg-mono-inv">0.97 · Collaborative Match</text>

      <rect x="244" y="86" width="154" height="18" rx="4" fill="#2c2927" />
      <rect x="244" y="86" width="118" height="18" rx="4" fill="rgba(245, 239, 230, 0.25)" class="anim-rank-2" />
      <text x="252" y="99" class="svg-mono-inv">0.93 · Semantic Rank</text>

      <rect x="244" y="112" width="154" height="18" rx="4" fill="#2c2927" />
      <rect x="244" y="112" width="98" height="18" rx="4" fill="rgba(245, 239, 230, 0.16)" class="anim-rank-3" />
      <text x="252" y="125" class="svg-mono-inv">0.89 · Context Score</text>

      <text x="220" y="178" text-anchor="middle" class="svg-caption">Collaborative Filtering · NLP/GPT Assistant · Streamlit + Docker</text>
    </svg>
  `;
}

function getProjectAnimation(id) {
  if (id === 'nordic-vision') return renderVisionAnimation();
  if (id === 'nordic-erp') return renderErpAnimation();
  if (id === 'nordic-os') return renderNordicOsAnimation();
  return renderAiRecommenderAnimation();
}

function renderProjects(filter = 'all') {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  const list = filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  grid.innerHTML = list
    .map(
      (p, idx) => `
        <article class="project-card" style="--stagger:${idx * 70}ms">
          <div class="project-visual">
            ${getProjectAnimation(p.id)}
          </div>
          <div class="project-copy">
            <div class="project-meta-row">
              <span class="kicker">${escapeHtml(p.categoryLabel)}</span>
              ${
                p.link
                  ? `<a href="${escapeHtml(p.link)}" target="_blank" rel="noopener noreferrer" class="text-link">${escapeHtml(p.linkLabel)} ↗</a>`
                  : ''
              }
            </div>
            <h3>${escapeHtml(p.title)}</h3>
            <p class="body-copy">${escapeHtml(p.summary)}</p>
            <p class="stack-text tabular">${p.stack.map(escapeHtml).join(' · ')}</p>
          </div>
        </article>
      `
    )
    .join('');

  document.querySelectorAll('[data-project-filter]').forEach((btn) => {
    const active = btn.dataset.projectFilter === filter;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
}

function renderExperience() {
  const listEl = document.getElementById('experience-list');
  const eduEl = document.getElementById('education-list');

  if (listEl) {
    listEl.innerHTML = EXPERIENCE.map(
      (item, idx) => `
        <article class="timeline-entry reveal-item" style="--stagger:${idx * 65}ms">
          <div class="timeline-head">
            <div>
              <h3>${escapeHtml(item.company)}</h3>
              <p class="timeline-role">${escapeHtml(item.role)} <span aria-hidden="true">·</span> ${escapeHtml(item.location)}</p>
            </div>
            <span class="timeline-period tabular">${escapeHtml(item.period)}</span>
          </div>
          <ul class="timeline-bullets">
            ${item.points
              .map(
                (pt) => `
                  <li>
                    <strong>${escapeHtml(pt.lead)}:</strong> ${escapeHtml(pt.text)}
                  </li>
                `
              )
              .join('')}
          </ul>
        </article>
      `
    ).join('');
  }

  if (eduEl) {
    eduEl.innerHTML = EDUCATION.map(
      (ed) => `
        <div class="edu-item">
          <div>
            <h4>${escapeHtml(ed.title)}</h4>
            <p class="muted-line">${escapeHtml(ed.institution)} <span aria-hidden="true">·</span> ${escapeHtml(ed.type)}</p>
          </div>
          <span class="timeline-period tabular">${escapeHtml(ed.year)}</span>
        </div>
      `
    ).join('');
  }
}

function buildRadarSvg() {
  const cx = 150;
  const cy = 150;
  const maxR = 96;
  const n = RADAR_SKILLS.length;
  const step = (Math.PI * 2) / n;

  const rings = [0.25, 0.5, 0.75, 1]
    .map((r) => {
      const pts = RADAR_SKILLS.map((_, i) => {
        const a = i * step - Math.PI / 2;
        return `${(cx + Math.cos(a) * maxR * r).toFixed(1)},${(cy + Math.sin(a) * maxR * r).toFixed(1)}`;
      }).join(' ');
      return `<polygon points="${pts}" class="radar-grid" />`;
    })
    .join('');

  const axes = RADAR_SKILLS.map((_, i) => {
    const a = i * step - Math.PI / 2;
    const x = (cx + Math.cos(a) * maxR).toFixed(1);
    const y = (cy + Math.sin(a) * maxR).toFixed(1);
    return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="radar-axis" />`;
  }).join('');

  const pts = RADAR_SKILLS.map((s, i) => {
    const a = i * step - Math.PI / 2;
    const r = s.value * maxR;
    return {
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r,
      lx: cx + Math.cos(a) * (maxR + 24),
      ly: cy + Math.sin(a) * (maxR + 24) + 4,
      name: s.name
    };
  });

  const shape = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const dots = pts
    .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" class="radar-point" />`)
    .join('');
  const labels = pts
    .map((p) => `<text x="${p.lx.toFixed(1)}" y="${p.ly.toFixed(1)}" class="radar-label">${escapeHtml(p.name)}</text>`)
    .join('');

  return `
    <svg viewBox="0 0 300 300" role="img" aria-label="Technical strengths radar chart">
      ${rings}
      ${axes}
      <polygon points="${shape}" class="radar-shape" />
      ${dots}
      ${labels}
    </svg>
  `;
}

function renderSkills() {
  const tableEl = document.getElementById('skills-spec-table');
  const radarEl = document.getElementById('skills-radar-host');

  if (tableEl) {
    tableEl.innerHTML = SKILL_CATEGORIES.map(
      (cat, idx) => `
        <div class="spec-row reveal-item" style="--stagger:${idx * 55}ms">
          <div class="spec-label">
            <span class="spec-num tabular">0${idx + 1}</span>
            <h3>${escapeHtml(cat.title)}</h3>
          </div>
          <p class="spec-values">${cat.items.map(escapeHtml).join(' · ')}</p>
        </div>
      `
    ).join('');
  }

  if (radarEl) {
    radarEl.innerHTML = buildRadarSvg();
  }
}

function renderContact() {
  const emailLink = document.getElementById('contact-email-link');
  const phoneLink = document.getElementById('contact-phone-link');
  const locationEl = document.getElementById('contact-location');
  const copyBtn = document.getElementById('copy-email-btn');

  if (emailLink) {
    emailLink.textContent = PROFILE.email;
    emailLink.href = `mailto:${PROFILE.email}`;
  }
  if (phoneLink) {
    phoneLink.textContent = PROFILE.phone;
    phoneLink.href = `tel:${PROFILE.phone.replaceAll(' ', '')}`;
  }
  if (locationEl) {
    locationEl.textContent = PROFILE.location;
  }

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      copyBtn.textContent = 'Copied';
      setTimeout(() => {
        copyBtn.textContent = 'Copy email';
      }, 1800);
    } catch {
      copyBtn.textContent = PROFILE.email;
    }
  });
}

function setupScrollReveal() {
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const targets = Array.from(document.querySelectorAll('.reveal-item'));
  if (prefersReduced || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('in-view'));
    return;
  }

  document.documentElement.classList.add('motion-enabled');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.04 }
  );

  targets.forEach((el) => observer.observe(el));
}

function bootstrap() {
  // 1. Render ALL portfolio content IMMEDIATELY (zero dependency on Three.js)
  renderProjects('all');
  renderExperience();
  renderSkills();
  renderContact();
  setupScrollReveal();

  // 2. Project filter controls
  document.querySelectorAll('[data-project-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      renderProjects(btn.dataset.projectFilter);
    });
  });

  // 3. Smooth damped scroll-motion loop (Hero sticky hold + 3D diorama camera choreography)
  const progressBar = document.getElementById('scroll-progress-bar');
  const heroRunway = document.getElementById('hero-runway');
  const heroStage = document.getElementById('hero-stage-motion');
  const heroMetrics = document.getElementById('hero-metrics-motion');
  const heroHoldFill = document.getElementById('hero-hold-fill');
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  let sceneApi = null;
  let targetScrollY = window.scrollY;
  let smoothScrollY = window.scrollY;

  window.addEventListener(
    'scroll',
    () => {
      targetScrollY = window.scrollY;
    },
    { passive: true }
  );

  function updateMotionFrame() {
    if (prefersReduced) {
      smoothScrollY = targetScrollY;
    } else {
      smoothScrollY += (targetScrollY - smoothScrollY) * 0.12;
      if (Math.abs(targetScrollY - smoothScrollY) < 0.25) {
        smoothScrollY = targetScrollY;
      }
    }

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, smoothScrollY / maxScroll));

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    // Drive 3D workstation camera smoothly
    sceneApi?.setScrollProgress(ratio);

    // Smooth Hero Sticky Hold choreography (only when desktop sticky runway is active)
    if (heroRunway && heroStage) {
      const runwayTravel = heroRunway.offsetHeight - window.innerHeight;
      if (runwayTravel > 120 && !prefersReduced) {
        const holdProgress = Math.min(1, Math.max(0, smoothScrollY / runwayTravel));

        if (heroHoldFill) {
          heroHoldFill.style.transform = `scaleX(${holdProgress.toFixed(4)})`;
        }

        // Hold crisp from 0 -> 0.52, then smoothly glide upward & fade 0.52 -> 1.0
        const exitT = Math.min(1, Math.max(0, (holdProgress - 0.52) / 0.48));
        const easedExit = exitT * exitT * (3 - 2 * exitT);
        const shiftY = easedExit * -34;
        const opacity = 1 - easedExit * 0.78;
        heroStage.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0)`;
        heroStage.style.opacity = opacity.toFixed(3);

        if (heroMetrics) {
          const metricShift = easedExit * -18;
          heroMetrics.style.transform = `translate3d(0, ${metricShift.toFixed(2)}px, 0)`;
          heroMetrics.style.opacity = (1 - easedExit * 0.65).toFixed(3);
        }
      } else {
        heroStage.style.transform = '';
        heroStage.style.opacity = '';
        if (heroMetrics) {
          heroMetrics.style.transform = '';
          heroMetrics.style.opacity = '';
        }
      }
    }

    requestAnimationFrame(updateMotionFrame);
  }
  requestAnimationFrame(updateMotionFrame);

  // 4. Scroll-spy navigation highlighting
  const sections = Array.from(document.querySelectorAll('section[data-section]'));
  const navLinks = Array.from(document.querySelectorAll('.topbar-nav a[href^="#"]'));
  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((a) => {
              a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-32% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
  }

  // 5. Resume PDF Modal
  const pdfModal = document.getElementById('pdf-modal');
  const pdfFrame = document.getElementById('pdf-modal-frame');
  const openTriggers = document.querySelectorAll('[data-open-resume]');
  const closeBtn = document.getElementById('pdf-modal-close');

  function openPdf() {
    if (!pdfModal || !pdfFrame) return;
    if (!pdfFrame.getAttribute('src')) {
      pdfFrame.setAttribute('src', RESUME_PDF_URL);
    }
    pdfModal.classList.add('open');
    pdfModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closePdf() {
    if (!pdfModal) return;
    pdfModal.classList.remove('open');
    pdfModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  openTriggers.forEach((el) => el.addEventListener('click', openPdf));
  closeBtn?.addEventListener('click', closePdf);
  pdfModal?.addEventListener('click', (e) => {
    if (e.target === pdfModal) closePdf();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pdfModal?.classList.contains('open')) {
      closePdf();
    }
  });

  document.querySelectorAll('[data-download-resume]').forEach((a) => {
    a.setAttribute('href', RESUME_PDF_URL);
    a.setAttribute('download', RESUME_DOWNLOAD_NAME);
  });

  // 6. Dynamically mount the 3D Coder Workstation AFTER all DOM sections are rendered
  const canvasHost = document.getElementById('workstation-canvas');
  if (canvasHost) {
    import('./workstation-scene.js')
      .then(({ initWorkstationScene }) => {
        sceneApi = initWorkstationScene(canvasHost);
      })
      .catch(() => {
        const fb = document.getElementById('webgl-fallback');
        if (fb) fb.hidden = false;
      });
  }
}

bootstrap();
