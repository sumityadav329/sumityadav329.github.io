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

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/* ==================== ACCESSIBLE MODAL FOCUS TRAP HELPER ==================== */

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function createAccessibleModal(modalEl, closeBtnEl, onAfterClose = null) {
  let lastFocused = null;

  function getFocusable() {
    return Array.from(modalEl.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el) => el.offsetParent !== null
    );
  }

  function handleKeydown(e) {
    if (!modalEl.classList.contains('open')) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }

    if (e.key === 'Tab') {
      const focusable = getFocusable();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first || !modalEl.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !modalEl.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  function open(triggerEl = null) {
    lastFocused = triggerEl || document.activeElement;
    modalEl.classList.add('open');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeydown);

    requestAnimationFrame(() => {
      const focusable = getFocusable();
      (closeBtnEl || focusable[0])?.focus();
    });
  }

  function close() {
    if (!modalEl.classList.contains('open')) return;
    modalEl.classList.remove('open');
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', handleKeydown);
    onAfterClose?.();
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  closeBtnEl?.addEventListener('click', close);
  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) close();
  });

  return { open, close };
}

/* ==================== LIVE WORKING PROJECT DIAGRAMS (SVG + CSS MOTION) ==================== */

function renderVisionAnimation() {
  return `
    <svg class="proj-anim" viewBox="0 0 440 200" role="img" aria-label="Animated Nordic Vision PatchCore inspection workflow diagram">
      <rect x="18" y="138" width="404" height="16" rx="4" fill="#e5dacb" />
      <line x1="24" y1="146" x2="416" y2="146" stroke="#c8b9a6" stroke-width="2" stroke-dasharray="10 10" class="anim-conveyor" />

      <rect x="176" y="16" width="88" height="28" rx="6" fill="#1c1917" />
      <rect x="202" y="44" width="36" height="14" rx="3" fill="#44403c" />
      <rect x="194" y="58" width="52" height="5" rx="2" fill="#d9562b" />
      <text x="220" y="34" text-anchor="middle" class="svg-mono-inv">GenICam</text>

      <polygon points="196,63 244,63 296,136 144,136" fill="rgba(217, 86, 43, 0.09)" />
      <line x1="158" y1="102" x2="282" y2="102" stroke="#d9562b" stroke-width="2" class="anim-laser" />

      <g class="anim-part-shift">
        <rect x="164" y="96" width="112" height="42" rx="7" fill="#faf7f2" stroke="#1c1917" stroke-width="1.6" />
        <circle cx="190" cy="117" r="10" fill="#efe6da" stroke="#78716c" stroke-width="1.2" />
        <circle cx="250" cy="117" r="10" fill="#efe6da" stroke="#78716c" stroke-width="1.2" />
        <circle cx="222" cy="112" r="13" fill="rgba(217, 86, 43, 0.32)" class="anim-hotspot" />
        <rect x="210" y="100" width="24" height="24" rx="3" fill="none" stroke="#d9562b" stroke-width="1.6" />
      </g>

      <rect x="22" y="24" width="112" height="44" rx="8" fill="#ffffff" stroke="#d9cdbe" />
      <text x="78" y="43" text-anchor="middle" class="svg-title">PatchCore</text>
      <text x="78" y="58" text-anchor="middle" class="svg-mono">ONNX · 11ms</text>

      <rect x="306" y="24" width="112" height="44" rx="8" fill="#ffffff" stroke="#d9cdbe" />
      <text x="362" y="43" text-anchor="middle" class="svg-title">PLC Output</text>
      <text x="362" y="58" text-anchor="middle" class="svg-mono-accent">Defect Routed</text>

      <path d="M134 46 L176 32" stroke="#c8b9a6" stroke-width="1.5" fill="none" />
      <path d="M264 32 L306 46" stroke="#c8b9a6" stroke-width="1.5" fill="none" />
      <circle r="3.5" fill="#d9562b" class="anim-packet-v1" />
      <circle r="3.5" fill="#d9562b" class="anim-packet-v2" />

      <text x="220" y="180" text-anchor="middle" class="svg-caption">Surface-Defect Heatmap · Dimensional Tolerance · PLC Trigger</text>
    </svg>
  `;
}

function renderErpAnimation() {
  return `
    <svg class="proj-anim" viewBox="0 0 440 200" role="img" aria-label="Animated Nordic ERP, MES, and E-QMS workflow diagram">
      <line x1="88" y1="68" x2="352" y2="68" stroke="#d6c8b6" stroke-width="2" />
      <line x1="88" y1="68" x2="352" y2="68" stroke="#d9562b" stroke-width="2" stroke-dasharray="18 246" class="anim-erp-flow" />

      <g>
        <rect x="24" y="40" width="96" height="56" rx="10" fill="#ffffff" stroke="#d4c7b7" />
        <text x="72" y="64" text-anchor="middle" class="svg-title">Nordic ERP</text>
        <text x="72" y="81" text-anchor="middle" class="svg-mono">Work Orders</text>
      </g>

      <g>
        <rect x="172" y="40" width="96" height="56" rx="10" fill="#1c1917" />
        <text x="220" y="64" text-anchor="middle" class="svg-title-inv">MES Floor</text>
        <text x="220" y="81" text-anchor="middle" class="svg-mono-inv">Execution</text>
      </g>

      <g>
        <rect x="320" y="40" width="96" height="56" rx="10" fill="#ffffff" stroke="#d9562b" stroke-width="1.5" />
        <text x="368" y="64" text-anchor="middle" class="svg-title">E-QMS</text>
        <text x="368" y="81" text-anchor="middle" class="svg-mono-accent">Approvals</text>
      </g>

      <rect x="32" y="118" width="376" height="44" rx="8" fill="#ffffff" stroke="#e2d7c8" />
      <text x="48" y="136" class="svg-mono">LOT-204 · Quality Gate</text>
      <text x="392" y="136" text-anchor="end" class="svg-mono-accent">Approved</text>
      <rect x="48" y="145" width="344" height="7" rx="3.5" fill="#efe6da" />
      <rect x="48" y="145" width="290" height="7" rx="3.5" fill="#d9562b" class="anim-bar-grow" />

      <text x="220" y="184" text-anchor="middle" class="svg-caption">Operations · Manufacturing Execution · Controlled Approvals &amp; Docs</text>
    </svg>
  `;
}

function renderNordicOsAnimation() {
  return `
    <svg class="proj-anim" viewBox="0 0 440 200" role="img" aria-label="Animated BUSY-Nordic ONE and Nordic OS synchronization hub diagram">
      <path d="M126 88 C165 56, 185 56, 220 88" fill="none" stroke="#d6c8b6" stroke-width="1.8" />
      <path d="M126 88 C165 120, 185 120, 220 88" fill="none" stroke="#d6c8b6" stroke-width="1.8" />
      <path d="M220 88 L314 54" fill="none" stroke="#d6c8b6" stroke-width="1.8" />
      <path d="M220 88 L314 92" fill="none" stroke="#d6c8b6" stroke-width="1.8" />
      <path d="M220 88 L314 130" fill="none" stroke="#d6c8b6" stroke-width="1.8" />

      <circle r="4" fill="#d9562b" class="anim-sync-fwd" />
      <circle r="4" fill="#1c1917" class="anim-sync-rev" />
      <circle r="3.5" fill="#d9562b" class="anim-sync-out1" />
      <circle r="3.5" fill="#d9562b" class="anim-sync-out2" />

      <rect x="24" y="60" width="102" height="56" rx="10" fill="#ffffff" stroke="#d4c7b7" />
      <text x="75" y="84" text-anchor="middle" class="svg-title">BUSY</text>
      <text x="75" y="101" text-anchor="middle" class="svg-mono">Accounting</text>

      <circle cx="220" cy="88" r="34" fill="#1c1917" />
      <circle cx="220" cy="88" r="41" fill="none" stroke="#d9562b" stroke-width="1.4" stroke-dasharray="6 6" class="anim-spin-slow" />
      <text x="220" y="85" text-anchor="middle" class="svg-title-inv">Nordic</text>
      <text x="220" y="100" text-anchor="middle" class="svg-mono-inv">ONE / OS</text>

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
          isStrong ? '#d9562b' : '#d6c8b6'
        }" class="anim-cell" style="animation-delay:${delay}s" />`
      );
    }
  }

  return `
    <svg class="proj-anim" viewBox="0 0 440 200" role="img" aria-label="Animated AI Chatbot and Collaborative Filtering Recommender Engine diagram">
      <text x="30" y="26" class="svg-mono">User-Item Similarity</text>
      ${cells.join('')}

      <line x1="176" y1="88" x2="216" y2="88" stroke="#d9562b" stroke-width="2" />
      <polygon points="214,83 222,88 214,93" fill="#d9562b" />

      <rect x="228" y="26" width="186" height="120" rx="10" fill="#1c1917" />
      <text x="244" y="48" class="svg-mono-inv">NLP / GPT · Top-K Match</text>

      <rect x="244" y="60" width="154" height="18" rx="4" fill="#2c2927" />
      <rect x="244" y="60" width="136" height="18" rx="4" fill="rgba(217, 86, 43, 0.85)" class="anim-rank-1" />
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

/* ==================== PROJECTS -> MINI CASE STUDIES ==================== */

function renderProjects(filter = 'all', onOpenCaseStudy = null) {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  const list = filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  grid.innerHTML = list
    .map(
      (p, idx) => `
        <article
          class="project-card"
          style="--stagger:${idx * 65}ms"
          data-project-id="${escapeHtml(p.id)}"
          tabindex="0"
          role="button"
          aria-label="Open case study for ${escapeHtml(p.title)}"
        >
          <div class="project-visual">
            ${getProjectAnimation(p.id)}
          </div>

          <div class="project-copy">
            <div class="project-meta-row">
              <span class="kicker">${escapeHtml(p.categoryLabel)}</span>
              ${
                p.nda
                  ? `<span class="nda-badge">NDA — architecture shown, code private</span>`
                  : `<span class="public-badge">Open-source demo</span>`
              }
            </div>

            <h3>${escapeHtml(p.title)}</h3>

            <dl class="case-dl">
              <div class="case-row">
                <dt>Problem</dt>
                <dd>${escapeHtml(p.problem)}</dd>
              </div>
              <div class="case-row">
                <dt>What I built</dt>
                <dd>${escapeHtml(p.built)}</dd>
              </div>
            </dl>

            <div class="outcome-group" aria-label="Project outcomes">
              <span class="outcome-label">Outcome</span>
              <div class="outcome-chips">
                ${p.outcomes
                  .map((m) => `<span class="metric-chip tabular">${escapeHtml(m)}</span>`)
                  .join('')}
              </div>
            </div>

            <div class="stack-row" aria-label="Technology stack">
              ${p.stack.map((tech) => `<span class="tech-tag tabular">${escapeHtml(tech)}</span>`).join('')}
            </div>

            <div class="card-footer-links">
              <span class="case-cta">Read case study →</span>
              ${(() => {
                const extLink = p.links?.[0] || (p.link ? { href: p.link, label: p.linkLabel || 'View link' } : null);
                return extLink
                  ? `<a
                      href="${escapeHtml(extLink.href)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="text-link"
                      data-external-link
                      aria-label="${escapeHtml(extLink.label)} for ${escapeHtml(p.title)} (opens in new tab)"
                    >${escapeHtml(extLink.label)} ↗</a>`
                  : '';
              })()}
            </div>
          </div>
        </article>
      `
    )
    .join('');

  grid.querySelectorAll('.project-card').forEach((card) => {
    const id = card.dataset.projectId;
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-external-link]')) return;
      onOpenCaseStudy?.(id, card);
    });
    card.addEventListener('keydown', (e) => {
      if (e.target.closest('[data-external-link]')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onOpenCaseStudy?.(id, card);
      }
    });
  });

  document.querySelectorAll('[data-project-filter]').forEach((btn) => {
    const active = btn.dataset.projectFilter === filter;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
}

/* ==================== EXPERIENCE, EARLIER ROLES & EDUCATION ==================== */

function renderExperience() {
  const listEl = document.getElementById('experience-list');
  const eduEl = document.getElementById('education-list');

  if (listEl) {
    const mainHtml = EXPERIENCE.map(
      (item, idx) => `
        <article class="timeline-entry reveal-item" style="--stagger:${idx * 60}ms">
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

    const earlierHtml = EARLIER_EXPERIENCE.length
      ? `
        <details class="earlier-exp">
          <summary>Earlier experience (${EARLIER_EXPERIENCE.map((e) => `${escapeHtml(e.company)} · ${escapeHtml(e.period)}`).join(', ')})</summary>
          <div class="earlier-exp-body">
            ${EARLIER_EXPERIENCE.map(
              (item) => `
                <p>
                  <strong>${escapeHtml(item.company)}</strong> — ${escapeHtml(item.role)} (${escapeHtml(item.period)}${item.location ? `, ${escapeHtml(item.location)}` : ''}): ${escapeHtml(item.text || item.summary || '')}
                </p>
              `
            ).join('')}
          </div>
        </details>
      `
      : '';

    listEl.innerHTML = mainHtml + earlierHtml;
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

/* ==================== TECHNICAL SKILLS & RADAR ==================== */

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

/* ==================== CONTACT & FORMSPREE FORM ==================== */

function setupContact() {
  const emailLink = document.getElementById('contact-email-link');
  const locationEl = document.getElementById('contact-location');
  const copyBtn = document.getElementById('copy-email-btn');
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('contact-form-status');
  const submitBtn = document.getElementById('contact-submit-btn');

  if (emailLink) {
    emailLink.textContent = PROFILE.email;
    emailLink.href = `mailto:${PROFILE.email}`;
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

  if (form && statusEl && submitBtn) {
    form.setAttribute('action', FORMSPREE_ENDPOINT);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const formData = new FormData(form);
      const name = String(formData.get('name') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const message = String(formData.get('message') || '').trim();

      if (!name || !email || !message) {
        statusEl.textContent = 'Please complete your name, email, and message.';
        statusEl.dataset.state = 'error';
        return;
      }

      if (FORMSPREE_ENDPOINT.includes('[your-form-id]')) {
        statusEl.innerHTML = `Formspree endpoint placeholder is active — replace <code>[your-form-id]</code> in <code>portfolio-data.js</code>, or email directly at <a class="text-link" href="mailto:${escapeHtml(PROFILE.email)}">${escapeHtml(PROFILE.email)}</a>.`;
        statusEl.dataset.state = 'info';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
      statusEl.textContent = '';
      statusEl.dataset.state = '';

      try {
        const res = await fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ name, email, message })
        });

        if (res.ok) {
          form.reset();
          statusEl.textContent = 'Message sent — thank you, I will reply shortly.';
          statusEl.dataset.state = 'success';
        } else {
          statusEl.textContent = `Could not submit form right now. You can email ${PROFILE.email} directly.`;
          statusEl.dataset.state = 'error';
        }
      } catch {
        statusEl.textContent = `Network error while sending. Please email ${PROFILE.email} directly.`;
        statusEl.dataset.state = 'error';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send message';
      }
    });
  }
}

/* ==================== CASE STUDY MODAL RENDERER ==================== */

function setupCaseStudyModal() {
  const modalEl = document.getElementById('case-modal');
  const closeBtn = document.getElementById('case-modal-close');
  const bodyEl = document.getElementById('case-modal-body');
  const titleEl = document.getElementById('case-modal-title');
  const categoryEl = document.getElementById('case-modal-category');

  if (!modalEl || !bodyEl || !titleEl) return null;
  const controller = createAccessibleModal(modalEl, closeBtn);

  function openProject(projectId, triggerEl) {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (!project) return;

    titleEl.textContent = project.title;
    if (categoryEl) {
      categoryEl.textContent = project.categoryLabel;
    }

    const roleText = project.details?.role || project.caseStudy?.role || '';
    const sectionsHtml = project.details?.sections
      ? project.details.sections
          .map(
            (sec) => `
              <div class="case-modal-section">
                <h4>${escapeHtml(sec.heading)}</h4>
                ${
                  Array.isArray(sec.body)
                    ? `<ul>${sec.body.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>`
                    : `<p>${escapeHtml(sec.body)}</p>`
                }
              </div>
            `
          )
          .join('')
      : `
          <div class="case-modal-section">
            <h4>Overview</h4>
            <p>${escapeHtml(project.caseStudy?.overview || '')}</p>
          </div>
          <div class="case-modal-section">
            <h4>What I Built &amp; Architecture</h4>
            <ul>
              ${(project.caseStudy?.architecture || []).map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
            </ul>
          </div>
          <div class="case-modal-section">
            <h4>Engineering Challenges &amp; Solutions</h4>
            <ul>
              ${(project.caseStudy?.challenges || []).map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
            </ul>
          </div>
        `;

    const modalLinks = project.links?.length
      ? project.links
      : project.link
        ? [{ href: project.link, label: project.linkLabel || 'View project' }]
        : [];

    bodyEl.innerHTML = `
      <div class="case-modal-badges">
        ${
          project.nda
            ? `<span class="nda-badge">NDA — architecture shown, code private</span>`
            : `<span class="public-badge">${escapeHtml(project.badge || 'Open-source project')}</span>`
        }
        ${roleText ? `<span class="role-label">${escapeHtml(roleText)}</span>` : ''}
      </div>

      <div class="case-modal-diagram">
        ${getProjectAnimation(project.id)}
      </div>

      <div class="case-modal-section">
        <h4>Problem</h4>
        <p>${escapeHtml(project.problem)}</p>
      </div>

      ${sectionsHtml}

      <div class="case-modal-section">
        <h4>Outcomes</h4>
        <div class="outcome-chips">
          ${project.outcomes.map((m) => `<span class="metric-chip tabular">${escapeHtml(m)}</span>`).join('')}
        </div>
      </div>

      <div class="case-modal-section">
        <h4>Stack</h4>
        <div class="stack-row">
          ${project.stack.map((tech) => `<span class="tech-tag tabular">${escapeHtml(tech)}</span>`).join('')}
        </div>
      </div>

      ${
        modalLinks.length
          ? `
            <div class="case-modal-actions">
              ${modalLinks
                .map(
                  (ln) => `
                    <a href="${escapeHtml(ln.href)}" target="_blank" rel="noopener noreferrer" class="btn-primary">
                      ${escapeHtml(ln.label)} ↗
                    </a>
                  `
                )
                .join('')}
            </div>
          `
          : ''
      }
    `;

    controller.open(triggerEl);
  }

  return { openProject, close: controller.close };
}

/* ==================== SCROLL REVEAL & WEBGL DETECTION ==================== */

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

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function syncDynamicSeoUrls() {
  const pageUrl = `${window.location.origin}${window.location.pathname}`;
  const ogImageUrl = new URL('./static/images/og-desk-scene.jpg', pageUrl).href;

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', pageUrl);

  let ogUrl = document.querySelector('meta[property="og:url"]');
  if (!ogUrl) {
    ogUrl = document.createElement('meta');
    ogUrl.setAttribute('property', 'og:url');
    document.head.appendChild(ogUrl);
  }
  ogUrl.setAttribute('content', pageUrl);

  document.querySelector('meta[property="og:image"]')?.setAttribute('content', ogImageUrl);
  document.querySelector('meta[name="twitter:image"]')?.setAttribute('content', ogImageUrl);
}

/* ==================== BOOTSTRAP ==================== */

function bootstrap() {
  syncDynamicSeoUrls();
  const caseModal = setupCaseStudyModal();

  // 1. Render ALL content synchronously on initial paint (zero blocking on Three.js)
  renderProjects('all', (id, triggerEl) => caseModal?.openProject(id, triggerEl));
  renderExperience();
  renderSkills();
  setupContact();
  setupScrollReveal();

  // 2. Project filter tabs
  document.querySelectorAll('[data-project-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      renderProjects(btn.dataset.projectFilter, (id, triggerEl) =>
        caseModal?.openProject(id, triggerEl)
      );
    });
  });

  // 3. Resume PDF Modal (Accessible focus trap + single Download action)
  const pdfModalEl = document.getElementById('pdf-modal');
  const pdfFrame = document.getElementById('pdf-modal-frame');
  const pdfCloseBtn = document.getElementById('pdf-modal-close');
  const pdfDownloadLink = document.getElementById('pdf-download-link');

  if (pdfDownloadLink) {
    pdfDownloadLink.setAttribute('href', RESUME_PDF_URL);
    pdfDownloadLink.setAttribute('download', RESUME_DOWNLOAD_NAME);
  }

  const pdfController = pdfModalEl ? createAccessibleModal(pdfModalEl, pdfCloseBtn) : null;
  document.querySelectorAll('[data-open-resume]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (pdfFrame && !pdfFrame.getAttribute('src')) {
        pdfFrame.setAttribute('src', RESUME_PDF_URL);
      }
      pdfController?.open(trigger);
    });
  });

  // 4. Smooth scroll-progress & 3D camera choreography loop
  const progressBar = document.getElementById('scroll-progress-bar');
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
      smoothScrollY += (targetScrollY - smoothScrollY) * 0.14;
      if (Math.abs(targetScrollY - smoothScrollY) < 0.25) {
        smoothScrollY = targetScrollY;
      }
    }

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, smoothScrollY / maxScroll));

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    sceneApi?.setScrollProgress(ratio);
    requestAnimationFrame(updateMotionFrame);
  }
  requestAnimationFrame(updateMotionFrame);

  // 5. Active nav underline synced with scroll via IntersectionObserver
  const sections = Array.from(document.querySelectorAll('section[data-section]'));
  const navLinks = Array.from(document.querySelectorAll('.topbar-nav a[href^="#"]'));
  if ('IntersectionObserver' in window && sections.length > 0) {
    const visibleMap = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleMap.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let activeId = '';
        let bestRatio = 0;
        for (const [id, ratio] of visibleMap.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            activeId = id;
          }
        }

        if (activeId) {
          navLinks.forEach((a) => {
            a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`);
          });
        }
      },
      { rootMargin: '-24% 0px -52% 0px', threshold: [0, 0.15, 0.4, 0.7] }
    );
    sections.forEach((s) => {
      if (s.id) observer.observe(s);
    });
  }

  // 6. Lazy-load Three.js right after first paint; show static poster ONLY when reduced-motion, no WebGL, or load error
  const canvasHost = document.getElementById('workstation-canvas');
  const showPosterFallback = () => {
    document.documentElement.classList.add('use-poster-fallback');
  };

  if (!canvasHost || prefersReduced || !supportsWebGL()) {
    showPosterFallback();
  } else {
    const mountScene = () => {
      import('./workstation-scene.js')
        .then(({ initWorkstationScene }) => {
          sceneApi = initWorkstationScene(canvasHost, {
            onReady() {
              canvasHost.classList.add('is-ready');
            }
          });
        })
        .catch(() => {
          showPosterFallback();
        });
    };

    // Defer until right after first paint so the single live 3D scene fades in cleanly
    requestAnimationFrame(() => {
      window.setTimeout(mountScene, 0);
    });
  }
}

bootstrap();
