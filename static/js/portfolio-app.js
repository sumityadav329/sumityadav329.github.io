import {
  PROFILE,
  EXPERIENCE,
  EARLIER_EXPERIENCE,
  EDUCATION,
  PROJECTS,
  SKILL_CATEGORIES,
  RADAR_SKILLS,
  RESUME_PDF_URL,
  RESUME_DOWNLOAD_NAME,
  FORMSPREE_ENDPOINT
} from './portfolio-data.js';

// Order must match SHOT_ORDER in workstation-scene.js
const SHOT_ORDER = ['hero', 'monitors', 'rig', 'wide', 'front'];
const SCENE_BUNDLE = './dist/workstation-scene.min.js';

const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Wraps [bracketed] placeholders so unfilled values are easy to spot on the page.
function withPlaceholders(str) {
  return escapeHtml(str).replace(/\[([^\]]+)\]/g, '<span class="placeholder">[$1]</span>');
}


/* ==================== LIVE WORKING PROJECT ANIMATIONS (SVG + CSS MOTION) ==================== */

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


/* ==================== PROJECTS → MINI CASE STUDIES ==================== */

function renderLinks(p, { inModal = false } = {}) {
  const links = p.links
    .map(
      (l) =>
        `<a href="${escapeHtml(l.href)}" target="_blank" rel="noopener noreferrer" class="text-link card-link">${escapeHtml(
          l.label
        )} <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>`
    )
    .join('');
  const cta = inModal ? '' : '<span class="read-more" aria-hidden="true">Read case study →</span>';
  return links + cta;
}

function renderNda(p) {
  if (p.nda) return '<span class="nda-badge">NDA — architecture shown, code private</span>';
  if (p.badge) return `<span class="nda-badge open-badge">${escapeHtml(p.badge)}</span>`;
  return '';
}

function renderChips(outcomes) {
  return `<ul class="metric-chips" aria-label="Outcomes">${outcomes
    .map((o) => `<li class="tabular">${withPlaceholders(o)}</li>`)
    .join('')}</ul>`;
}

function renderTags(stack) {
  return `<ul class="stack-tags" aria-label="Tech stack">${stack
    .map((t) => `<li class="tabular">${escapeHtml(t)}</li>`)
    .join('')}</ul>`;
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
              ${renderNda(p)}
            </div>
            <h3><button type="button" class="card-open" data-open-project="${escapeHtml(p.id)}" aria-haspopup="dialog">${escapeHtml(
              p.title
            )}</button></h3>
            <dl class="case-lines">
              <div><dt>Problem</dt><dd>${withPlaceholders(p.problem)}</dd></div>
              <div><dt>What I built</dt><dd>${withPlaceholders(p.built)}</dd></div>
            </dl>
            ${renderChips(p.outcomes)}
            ${renderTags(p.stack)}
            <div class="card-links">${renderLinks(p)}</div>
          </div>
        </article>
      `
    )
    .join('');

  document.querySelectorAll('[data-project-filter]').forEach((btn) => {
    const active = btn.dataset.projectFilter === filter;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function renderProjectModal(p) {
  return `
    <div class="project-modal-visual">${getProjectAnimation(p.id)}</div>
    <div class="project-modal-body">
      <div class="project-meta-row">
        <span class="kicker">${escapeHtml(p.categoryLabel)}</span>
        ${renderNda(p)}
      </div>
      <h2 id="project-modal-heading">${escapeHtml(p.title)}</h2>
      <p class="muted-line">${withPlaceholders(p.details.role)}</p>
      <dl class="case-lines">
        <div><dt>Problem</dt><dd>${withPlaceholders(p.problem)}</dd></div>
        <div><dt>What I built</dt><dd>${withPlaceholders(p.built)}</dd></div>
      </dl>
      ${renderChips(p.outcomes)}
      ${p.details.sections
        .map(
          (s) => `
            <section class="case-section">
              <h3>${escapeHtml(s.heading)}</h3>
              ${
                Array.isArray(s.body)
                  ? `<ul>${s.body.map((li) => `<li>${withPlaceholders(li)}</li>`).join('')}</ul>`
                  : `<p>${withPlaceholders(s.body)}</p>`
              }
            </section>`
        )
        .join('')}
      ${renderTags(p.stack)}
      ${p.links.length ? `<div class="card-links">${renderLinks(p, { inModal: true })}</div>` : ''}
    </div>
  `;
}

/* ==================== EXPERIENCE ==================== */

function renderExperience() {
  const listEl = document.getElementById('experience-list');
  const eduEl = document.getElementById('education-list');

  if (listEl) {
    const entries = EXPERIENCE.map(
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
            ${item.points.map((pt) => `<li><strong>${escapeHtml(pt.lead)}:</strong> ${escapeHtml(pt.text)}</li>`).join('')}
          </ul>
        </article>
      `
    ).join('');

    const earlier = EARLIER_EXPERIENCE.length
      ? `
        <details class="earlier-exp reveal-item">
          <summary>Earlier experience</summary>
          <ul>
            ${EARLIER_EXPERIENCE.map(
              (e) =>
                `<li><strong>${escapeHtml(e.company)}</strong> · ${escapeHtml(e.role)} <span class="tabular">(${escapeHtml(
                  e.period
                )})</span>. ${escapeHtml(e.text)}</li>`
            ).join('')}
          </ul>
        </details>`
      : '';

    listEl.innerHTML = entries + earlier;
  }

  if (eduEl) {
    eduEl.innerHTML = EDUCATION.map(
      (ed) => `
        <div class="edu-item">
          <div>
            <h3>${escapeHtml(ed.title)}</h3>
            ${ed.hideMeta ? '' : `<p class="muted-line">${escapeHtml(ed.institution)} <span aria-hidden="true">·</span> ${escapeHtml(ed.type)}</p>`}
          </div>
          <span class="timeline-period tabular">${escapeHtml(ed.year)}</span>
        </div>
      `
    ).join('');
  }
}

/* ==================== SKILLS ==================== */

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
  const dots = pts.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" class="radar-point" />`).join('');
  const labels = pts
    .map((p) => `<text x="${p.lx.toFixed(1)}" y="${p.ly.toFixed(1)}" class="radar-label">${escapeHtml(p.name)}</text>`)
    .join('');

  const summary = RADAR_SKILLS.map((s) => `${s.name} ${Math.round(s.value * 100)}%`).join(', ');
  return `
    <svg viewBox="0 0 300 300" role="img" aria-label="Technical strengths radar chart: ${escapeHtml(summary)}">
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

  if (radarEl) radarEl.innerHTML = buildRadarSvg();
}

/* ==================== CONTACT ==================== */

function setupContact() {
  const emailLink = document.getElementById('contact-email-link');
  const copyBtn = document.getElementById('copy-email-btn');
  const copyStatus = document.getElementById('copy-email-status');

  if (emailLink) {
    emailLink.textContent = PROFILE.email;
    emailLink.href = `mailto:${PROFILE.email}`;
  }

  copyBtn?.addEventListener('click', async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      ok = true;
    } catch {
      // Fallback for browsers without async clipboard permission
      const ta = document.createElement('textarea');
      ta.value = PROFILE.email;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      ta.remove();
    }
    copyBtn.textContent = ok ? 'Copied' : 'Copy failed';
    if (copyStatus) copyStatus.textContent = ok ? 'Email address copied to clipboard.' : 'Could not copy. Select the address manually.';
    setTimeout(() => {
      copyBtn.textContent = 'Copy email';
      if (copyStatus) copyStatus.textContent = '';
    }, 2200);
  });

  const form = document.getElementById('contact-form');
  const status = document.getElementById('contact-form-status');
  if (!form || !status) return;

  const endpointReady = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(FORMSPREE_ENDPOINT);
  if (endpointReady) form.action = FORMSPREE_ENDPOINT;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const data = new FormData(form);
    if (data.get('_gotcha')) return; // honeypot filled → bot

    const submitBtn = form.querySelector('button[type="submit"]');

    if (!endpointReady) {
      // Formspree not configured yet: hand the message to the visitor's mail client.
      const subject = encodeURIComponent(`Portfolio enquiry from ${data.get('name')}`);
      const body = encodeURIComponent(`${data.get('message')}\n\n— ${data.get('name')} (${data.get('email')})`);
      window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
      status.textContent = 'Opening your email app…';
      status.dataset.state = 'info';
      return;
    }

    submitBtn.disabled = true;
    status.textContent = 'Sending…';
    status.dataset.state = 'info';
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      status.textContent = 'Thanks! Your message is on its way. I usually reply within two working days.';
      status.dataset.state = 'success';
    } catch {
      status.textContent = `Sorry, that didn't send. Please email me directly at ${PROFILE.email}.`;
      status.dataset.state = 'error';
    } finally {
      submitBtn.disabled = false;
    }
  });
}

/* ==================== ACCESSIBLE MODALS (focus trap, Esc, restore focus) ==================== */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, iframe, [tabindex]:not([tabindex="-1"])';

function createModal(root, { onOpen, onClose } = {}) {
  let lastFocus = null;
  const dialog = root.querySelector('[role="dialog"]') || root;

  function focusables() {
    return Array.from(dialog.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null || el === document.activeElement);
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = focusables();
    if (!items.length) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function open(trigger) {
    lastFocus = trigger || document.activeElement;
    onOpen?.();
    root.hidden = false;
    // next frame so the opacity transition runs
    requestAnimationFrame(() => root.classList.add('open'));
    document.body.classList.add('modal-open');
    document.querySelector('.page-flow')?.setAttribute('inert', '');
    document.querySelector('.topbar')?.setAttribute('inert', '');
    document.addEventListener('keydown', onKey);
    const target = dialog.querySelector('[data-autofocus]') || focusables()[0];
    target?.focus();
  }

  function close() {
    if (root.hidden) return;
    root.classList.remove('open');
    root.hidden = true;
    document.body.classList.remove('modal-open');
    document.querySelector('.page-flow')?.removeAttribute('inert');
    document.querySelector('.topbar')?.removeAttribute('inert');
    document.removeEventListener('keydown', onKey);
    onClose?.();
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  root.addEventListener('click', (e) => {
    if (e.target === root || e.target.closest('[data-close-modal]')) close();
  });

  return { open, close };
}

function setupProjectModal() {
  const root = document.getElementById('project-modal');
  const content = document.getElementById('project-modal-content');
  if (!root || !content) return;
  const modal = createModal(root);

  document.getElementById('projects-grid')?.addEventListener('click', (e) => {
    if (e.target.closest('a')) return; // let real links work
    const card = e.target.closest('.project-card');
    if (!card) return;
    const btn = card.querySelector('[data-open-project]');
    const project = PROJECTS.find((p) => p.id === btn?.dataset.openProject);
    if (!project) return;
    content.innerHTML = renderProjectModal(project);
    content.scrollTop = 0;
    modal.open(btn);
  });
}

function setupResumeModal() {
  const root = document.getElementById('pdf-modal');
  const frame = document.getElementById('pdf-modal-frame');
  if (!root || !frame) return;
  const modal = createModal(root, {
    onOpen() {
      if (!frame.getAttribute('src')) frame.setAttribute('src', `${RESUME_PDF_URL}#view=FitH`);
    }
  });
  document.querySelectorAll('[data-open-resume]').forEach((el) =>
    el.addEventListener('click', (e) => {
      e.preventDefault();
      modal.open(el);
    })
  );
  document.querySelectorAll('[data-download-resume]').forEach((a) => {
    a.setAttribute('href', RESUME_PDF_URL);
    a.setAttribute('download', RESUME_DOWNLOAD_NAME);
  });
}

/* ==================== NAV: SCROLL-SPY + SMOOTH SCROLL WITH HEADER OFFSET ==================== */

function headerOffset() {
  const bar = document.querySelector('.topbar');
  return (bar?.offsetHeight || 70) + 14;
}

function setupNav() {
  const links = Array.from(document.querySelectorAll('.topbar-nav a[href^="#"]'));
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  function setActive(id) {
    links.forEach((a) => {
      const on = id !== null && a.getAttribute('href') === `#${id}`;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    // Track which sections currently cross a thin band just below the header.
    const visible = new Set();
    const hero = document.getElementById('top');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        if (visible.has(hero)) {
          setActive(null);
          return;
        }
        // pick the visible nav section that sits lowest on the page (the one you scrolled into)
        const current = sections.filter((s) => visible.has(s)).pop();
        if (current) setActive(current.id);
      },
      { rootMargin: `-${headerOffset()}px 0px -55% 0px`, threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
    if (hero) observer.observe(hero);
  }

  // Smooth scroll that respects the sticky header (CSS scroll-padding handles no-JS).
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id === '#' || id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const y = id === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - headerOffset() + 14;
    window.scrollTo({ top: y, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
    // move keyboard focus to the section without a second jump
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
}

/* ==================== SCROLL REVEAL ==================== */

function setupScrollReveal() {
  const targets = Array.from(document.querySelectorAll('.reveal-item'));
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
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

/* ==================== 3D SCENE: LAZY LOAD, SHOT CHOREOGRAPHY, POSTER FALLBACK ==================== */

// true only for a hardware-accelerated WebGL context. Software renderers (SwiftShader,
// llvmpipe, blocklisted GPUs) get the static poster: the live scene would stall the main thread.
function hardwareWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return false;
  }
}

// The poster is shown from first paint; it stays when there is no live scene.
function keepPoster() {
  document.documentElement.classList.add('scene-poster');
}

function setupScene() {
  const host = document.getElementById('workstation-canvas');
  if (!host) return;

  const forceScene = new URLSearchParams(location.search).has('scene'); // ?scene forces the live scene (debug)
  if (!forceScene && (prefersReducedMotion || !hardwareWebGL())) {
    keepPoster();
    return;
  }

  const windows = Array.from(document.querySelectorAll('[data-cam]'));
  let api = null;
  let anyWindowVisible = true;

  // Which shot to show: interpolate between the window gaps by their position on the page.
  function computeShotProgress() {
    const mid = window.scrollY + window.innerHeight / 2;
    const centers = windows.map((el) => {
      const r = el.getBoundingClientRect();
      return { y: r.top + window.scrollY + r.height / 2, idx: SHOT_ORDER.indexOf(el.dataset.cam) };
    });
    if (mid <= centers[0].y) return centers[0].idx;
    for (let i = 0; i < centers.length - 1; i++) {
      const a = centers[i];
      const b = centers[i + 1];
      if (mid <= b.y) {
        const t = (mid - a.y) / Math.max(1, b.y - a.y);
        return a.idx + (b.idx - a.idx) * t;
      }
    }
    return centers[centers.length - 1].idx;
  }

  // Centre the shot inside whichever window is most visible (hero right column, mobile viewport, gaps).
  function computeFrame() {
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    let best = null;
    let bestVisible = 0;
    for (const el of windows) {
      const r = el.getBoundingClientRect();
      const top = Math.max(r.top, 0);
      const bottom = Math.min(r.bottom, vh);
      const visible = bottom - top;
      if (visible > bestVisible) {
        bestVisible = visible;
        // Shots are composed to span roughly the full viewport height in width; pull the
        // camera back when the window is narrower than that so the scene still fits.
        const zoom = Math.max(1, (1.05 * vh) / Math.max(1, r.width));
        best = { x: r.left + r.width / 2, y: (top + bottom) / 2, zoom };
      }
    }
    if (!best) return { x: vw / 2, y: vh / 2, zoom: 1 };
    return best;
  }

  if ('IntersectionObserver' in window) {
    const seen = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => (en.isIntersecting ? seen.add(en.target) : seen.delete(en.target)));
        anyWindowVisible = seen.size > 0;
        api?.setActive(anyWindowVisible && !document.hidden);
      },
      { rootMargin: '80px 0px' }
    );
    windows.forEach((w) => io.observe(w));
  }

  document.addEventListener('visibilitychange', () => api?.setActive(anyWindowVisible && !document.hidden));

  // Layout reads happen once per frame at most, and only after a scroll or resize.
  let queued = false;
  function push() {
    queued = false;
    if (!api) return;
    api.setShotProgress(computeShotProgress());
    const f = computeFrame();
    api.setFrameCenter(f.x, f.y, f.zoom);
  }
  function queue() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(push);
    }
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);

  function load() {
    import(SCENE_BUNDLE)
      .then(({ initWorkstationScene }) => {
        api = initWorkstationScene(host, { dprCap: 1.75 });
        push();
        api.setActive(anyWindowVisible && !document.hidden);
        requestAnimationFrame(() => document.documentElement.classList.add('scene-ready'));
      })
      .catch(() => keepPoster());
  }

  // Lazy-load Three.js after first paint: on the first interaction, or once the page
  // has been idle for a moment, whichever comes first. The poster covers the wait.
  let started = false;
  const triggers = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'];
  function start() {
    if (started) return;
    started = true;
    triggers.forEach((t) => window.removeEventListener(t, start));
    if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 1500 });
    else setTimeout(load, 200);
  }
  triggers.forEach((t) => window.addEventListener(t, start, { passive: true, once: true }));
  const afterLoad = () => setTimeout(start, 3000);
  if (document.readyState === 'complete') afterLoad();
  else window.addEventListener('load', afterLoad, { once: true });
}

/* ==================== BOOTSTRAP ==================== */

function bootstrap() {
  renderProjects('all');
  renderExperience();
  renderSkills();
  setupContact();
  setupScrollReveal();
  setupProjectModal();
  setupResumeModal();
  setupNav();

  document.querySelectorAll('[data-project-filter]').forEach((btn) => {
    btn.addEventListener('click', () => renderProjects(btn.dataset.projectFilter));
  });

  const year = document.getElementById('footer-year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Scroll progress hairline
  const progressBar = document.getElementById('scroll-progress-bar');
  if (progressBar) {
    let ticking = false;
    const paint = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressBar.style.transform = `scaleX(${Math.min(1, window.scrollY / max).toFixed(4)})`;
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(paint);
        }
      },
      { passive: true }
    );
    paint();
  }

  setupScene();
}

bootstrap();
