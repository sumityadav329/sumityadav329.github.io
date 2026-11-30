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
import { initWorkstationScene } from './workstation-scene.js';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderExperience() {
  const container = document.getElementById('panel-experience');
  if (!container) return;

  const expHtml = EXPERIENCE.map(
    (item) => `
      <article class="entry-block">
        <div class="entry-head">
          <h3>${escapeHtml(item.company)}</h3>
          <span class="entry-period tabular">${escapeHtml(item.period)}</span>
        </div>
        <p class="entry-meta">${escapeHtml(item.role)} <span aria-hidden="true">·</span> ${escapeHtml(item.location)}</p>
        <ul class="entry-points">
          ${item.points
            .map(
              (pt) => `
                <li>
                  <span class="point-lead">${escapeHtml(pt.lead)}:</span>
                  ${escapeHtml(pt.text)}
                </li>
              `
            )
            .join('')}
        </ul>
      </article>
    `
  ).join('');

  const eduHtml = EDUCATION.map(
    (ed) => `
      <div class="edu-row">
        <div>
          <h4>${escapeHtml(ed.title)}</h4>
          <p class="entry-meta">${escapeHtml(ed.institution)} <span aria-hidden="true">·</span> ${escapeHtml(ed.type)}</p>
        </div>
        <span class="entry-period tabular">${escapeHtml(ed.year)}</span>
      </div>
    `
  ).join('');

  container.innerHTML = `
    <div class="drawer-section-head">
      <h2>Work Experience</h2>
      <p class="section-sub">Industrial computer vision, enterprise software, and data systems across five roles.</p>
    </div>
    <div class="entry-list">${expHtml}</div>
    <div class="drawer-divider"></div>
    <div class="drawer-section-head compact">
      <h3>Education &amp; Certification</h3>
    </div>
    <div class="edu-list">${eduHtml}</div>
  `;
}

function renderProjects(filter = 'all', activeScreenMode = 'vision', onProjectFocus) {
  const container = document.getElementById('panel-projects');
  if (!container) return;

  const filtered = filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  const cardsHtml = filtered
    .map((p) => {
      const isShowing = p.screenMode === activeScreenMode;
      return `
        <article class="project-item">
          <div class="project-top">
            <span class="meta-line">${escapeHtml(p.categoryLabel)}</span>
            ${
              p.link
                ? `<a class="inline-link" href="${escapeHtml(p.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.linkLabel)} ↗</a>`
                : ''
            }
          </div>
          <h3>${escapeHtml(p.title)}</h3>
          <p class="project-summary">${escapeHtml(p.summary)}</p>
          <p class="stack-line">${p.stack.map(escapeHtml).join(' · ')}</p>
          <div class="project-actions">
            <button type="button" class="btn-subtle ${isShowing ? 'is-active' : ''}" data-screen-mode="${escapeHtml(p.screenMode)}">
              ${isShowing ? 'Active on 3D Monitor' : 'Display on 3D Monitor'}
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="drawer-section-head">
      <h2>Key Projects</h2>
      <p class="section-sub">Select any project to stream its live architecture view onto the 3D center monitor.</p>
    </div>
    <div class="filter-bar" role="tablist" aria-label="Filter projects by category">
      <button type="button" class="filter-tab ${filter === 'all' ? 'active' : ''}" data-project-filter="all">All</button>
      <button type="button" class="filter-tab ${filter === 'vision' ? 'active' : ''}" data-project-filter="vision">Computer Vision</button>
      <button type="button" class="filter-tab ${filter === 'enterprise' ? 'active' : ''}" data-project-filter="enterprise">Enterprise</button>
      <button type="button" class="filter-tab ${filter === 'ai' ? 'active' : ''}" data-project-filter="ai">AI &amp; Data</button>
    </div>
    <div class="project-list">${cardsHtml}</div>
  `;

  container.querySelectorAll('[data-project-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      renderProjects(btn.dataset.projectFilter, activeScreenMode, onProjectFocus);
    });
  });

  container.querySelectorAll('[data-screen-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onProjectFocus(btn.dataset.screenMode, filter);
    });
  });
}

function buildRadarSvg() {
  const cx = 140;
  const cy = 140;
  const maxR = 92;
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

  const dataPts = RADAR_SKILLS.map((s, i) => {
    const a = i * step - Math.PI / 2;
    const r = s.value * maxR;
    return {
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r,
      lx: cx + Math.cos(a) * (maxR + 22),
      ly: cy + Math.sin(a) * (maxR + 22) + 4,
      name: s.name
    };
  });

  const shapePoints = dataPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const dots = dataPts
    .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" class="radar-point" />`)
    .join('');
  const labels = dataPts
    .map(
      (p) =>
        `<text x="${p.lx.toFixed(1)}" y="${p.ly.toFixed(1)}" class="radar-label">${escapeHtml(p.name)}</text>`
    )
    .join('');

  return `
    <svg viewBox="0 0 280 280" role="img" aria-label="Engineering capability radar chart">
      ${rings}
      ${axes}
      <polygon points="${shapePoints}" class="radar-shape" />
      ${dots}
      ${labels}
    </svg>
  `;
}

function renderSkills(activeCat = 'all') {
  const container = document.getElementById('panel-skills');
  if (!container) return;

  const groups =
    activeCat === 'all' ? SKILL_CATEGORIES : SKILL_CATEGORIES.filter((c) => c.id === activeCat);

  const groupsHtml = groups
    .map(
      (g) => `
        <div class="skill-group">
          <h3>${escapeHtml(g.title)}</h3>
          <p class="skill-items">${g.items.map(escapeHtml).join(' · ')}</p>
        </div>
      `
    )
    .join('');

  container.innerHTML = `
    <div class="drawer-section-head">
      <h2>Technical Skills</h2>
      <p class="section-sub">Core stack spanning industrial computer vision, full-stack web architecture, and DevOps.</p>
    </div>
    <div class="radar-wrap">${buildRadarSvg()}</div>
    <div class="filter-bar" role="tablist" aria-label="Filter skill categories">
      <button type="button" class="filter-tab ${activeCat === 'all' ? 'active' : ''}" data-skill-cat="all">All</button>
      <button type="button" class="filter-tab ${activeCat === 'vision-ai' ? 'active' : ''}" data-skill-cat="vision-ai">Vision &amp; AI</button>
      <button type="button" class="filter-tab ${activeCat === 'backend-web' ? 'active' : ''}" data-skill-cat="backend-web">Backend</button>
      <button type="button" class="filter-tab ${activeCat === 'databases-devops' ? 'active' : ''}" data-skill-cat="databases-devops">DevOps</button>
      <button type="button" class="filter-tab ${activeCat === 'hardware' ? 'active' : ''}" data-skill-cat="hardware">Hardware</button>
    </div>
    <div class="skill-groups">${groupsHtml}</div>
  `;

  container.querySelectorAll('[data-skill-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      renderSkills(btn.dataset.skillCat);
    });
  });
}

function renderContact(onOpenPdf) {
  const container = document.getElementById('panel-contact');
  if (!container) return;

  container.innerHTML = `
    <div class="drawer-section-head">
      <h2>Contact</h2>
      <p class="section-sub">Available for computer vision, AI/ML engineering, and full-stack systems roles or consulting.</p>
    </div>
    <div class="contact-list">
      <div class="contact-row">
        <span class="contact-label">Email</span>
        <div class="contact-value-row">
          <a href="mailto:${escapeHtml(PROFILE.email)}" class="contact-link">${escapeHtml(PROFILE.email)}</a>
          <button type="button" class="btn-subtle" id="copy-email-btn">Copy</button>
        </div>
      </div>
      <div class="contact-row">
        <span class="contact-label">Phone</span>
        <a href="tel:${escapeHtml(PROFILE.phone.replaceAll(' ', ''))}" class="contact-link tabular">${escapeHtml(PROFILE.phone)}</a>
      </div>
      <div class="contact-row">
        <span class="contact-label">Location</span>
        <span class="contact-text">${escapeHtml(PROFILE.location)}</span>
      </div>
      <div class="contact-row">
        <span class="contact-label">Profiles</span>
        <div class="contact-links-inline">
          <a href="${escapeHtml(PROFILE.github)}" target="_blank" rel="noopener noreferrer" class="inline-link">GitHub ↗</a>
          <span aria-hidden="true">·</span>
          <a href="${escapeHtml(PROFILE.linkedin)}" target="_blank" rel="noopener noreferrer" class="inline-link">LinkedIn ↗</a>
        </div>
      </div>
    </div>
    <div class="drawer-divider"></div>
    <div class="contact-resume-box">
      <h3>One-Page Resume</h3>
      <p class="section-sub">View the embedded PDF directly or download a copy for offline review.</p>
      <div class="contact-resume-actions">
        <button type="button" class="btn-primary" id="contact-view-pdf">View Resume PDF</button>
        <a href="${escapeHtml(RESUME_PDF_URL)}" download="${escapeHtml(RESUME_DOWNLOAD_NAME)}" class="btn-subtle">Download PDF</a>
      </div>
    </div>
  `;

  const copyBtn = document.getElementById('copy-email-btn');
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      copyBtn.textContent = 'Copied';
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
      }, 1800);
    } catch {
      copyBtn.textContent = PROFILE.email;
    }
  });

  document.getElementById('contact-view-pdf')?.addEventListener('click', onOpenPdf);
}

function bootstrap() {
  const canvasHost = document.getElementById('workstation-canvas');
  const drawer = document.getElementById('portfolio-drawer');
  const heroOverlay = document.getElementById('hero-intro');
  const hoverHint = document.getElementById('scene-hover-hint');
  const dockWrapper = document.getElementById('control-dock-wrap');
  const dockToggle = document.getElementById('dock-collapse-btn');
  const pdfModal = document.getElementById('pdf-modal');
  const pdfFrame = document.getElementById('pdf-modal-frame');

  let activeSection = 'overview';
  let currentProjectFilter = 'all';
  let hudCollapsed = false;
  let sceneApi = null;

  function syncDockButtons(state) {
    if (!state) return;
    if (state.preset) {
      document.querySelectorAll('[data-camera]').forEach((b) => {
        b.classList.toggle('active', b.dataset.camera === state.preset);
      });
    }
    if (typeof state.scanOn === 'boolean') {
      const el = document.getElementById('btn-toggle-scan');
      if (el) el.classList.toggle('active', state.scanOn);
    }
    if (typeof state.lampOn === 'boolean') {
      const el = document.getElementById('btn-toggle-lamp');
      if (el) el.classList.toggle('active', state.lampOn);
    }
    if (typeof state.turboOn === 'boolean') {
      const el = document.getElementById('btn-toggle-turbo');
      if (el) el.classList.toggle('active', state.turboOn);
    }
    if (typeof state.autoRotate === 'boolean') {
      const el = document.getElementById('btn-toggle-orbit');
      if (el) el.classList.toggle('active', state.autoRotate);
    }
    if (state.screenMode) {
      renderProjects(currentProjectFilter, state.screenMode, handleProjectFocus);
    }
  }

  function handleProjectFocus(mode, filter) {
    currentProjectFilter = filter || currentProjectFilter;
    sceneApi?.setScreenMode(mode);
    sceneApi?.setCameraPreset('monitors');
    renderProjects(currentProjectFilter, mode, handleProjectFocus);
  }

  function setSection(section) {
    activeSection = section;
    document.querySelectorAll('[data-nav]').forEach((link) => {
      link.classList.toggle('active', link.dataset.nav === section);
      link.setAttribute('aria-current', link.dataset.nav === section ? 'page' : 'false');
    });

    const showDrawer = section !== 'overview';
    drawer?.classList.toggle('open', showDrawer);
    drawer?.setAttribute('aria-hidden', String(!showDrawer));
    heroOverlay?.classList.toggle('hidden-state', showDrawer || hudCollapsed);

    document.querySelectorAll('.drawer-panel').forEach((panel) => {
      panel.hidden = panel.id !== `panel-${section}`;
    });

    if (section === 'overview') {
      sceneApi?.setCameraPreset('studio');
    } else if (section === 'projects') {
      sceneApi?.setCameraPreset('monitors');
    } else if (section === 'skills') {
      sceneApi?.setCameraPreset('coder');
    } else if (section === 'experience') {
      sceneApi?.setCameraPreset('overview');
    } else if (section === 'contact') {
      sceneApi?.setCameraPreset('studio');
    }
  }

  function openPdfModal() {
    if (!pdfModal || !pdfFrame) return;
    if (!pdfFrame.getAttribute('src')) {
      pdfFrame.setAttribute('src', RESUME_PDF_URL);
    }
    pdfModal.classList.add('open');
    pdfModal.setAttribute('aria-hidden', 'false');
  }

  function closePdfModal() {
    if (!pdfModal) return;
    pdfModal.classList.remove('open');
    pdfModal.setAttribute('aria-hidden', 'true');
  }

  function toggleHud() {
    hudCollapsed = !hudCollapsed;
    dockWrapper?.classList.toggle('collapsed', hudCollapsed);
    heroOverlay?.classList.toggle('hidden-state', hudCollapsed || activeSection !== 'overview');
    if (dockToggle) {
      dockToggle.textContent = hudCollapsed ? 'Show Controls' : 'Hide Controls';
      dockToggle.setAttribute('aria-expanded', String(!hudCollapsed));
    }
  }

  // Mount Three.js scene
  if (canvasHost) {
    try {
      sceneApi = initWorkstationScene(canvasHost, {
        onHover(hit) {
          if (!hoverHint) return;
          if (hit) {
            hoverHint.textContent = hit.label;
            hoverHint.classList.add('visible');
          } else {
            hoverHint.classList.remove('visible');
          }
        },
        onSelectSection(section) {
          setSection(section);
        },
        onStateChange(patch) {
          syncDockButtons(patch);
        }
      });
      syncDockButtons(sceneApi.getState());
    } catch {
      const fallback = document.getElementById('webgl-fallback');
      if (fallback) fallback.hidden = false;
    }
  }

  // Populate drawer content
  renderExperience();
  renderProjects('all', 'vision', handleProjectFocus);
  renderSkills('all');
  renderContact(openPdfModal);

  // Wire navigation links
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      setSection(btn.dataset.nav);
    });
  });

  document.getElementById('drawer-close-btn')?.addEventListener('click', () => {
    setSection('overview');
  });

  // Wire Hero CTAs & Top Bar Resume CTA
  document.getElementById('hero-projects-btn')?.addEventListener('click', () => {
    setSection('projects');
  });
  document.getElementById('hero-resume-btn')?.addEventListener('click', openPdfModal);
  document.getElementById('topbar-resume-btn')?.addEventListener('click', openPdfModal);
  document.getElementById('pdf-modal-close')?.addEventListener('click', closePdfModal);
  pdfModal?.addEventListener('click', (e) => {
    if (e.target === pdfModal) closePdfModal();
  });

  // Wire Bottom Control Dock
  document.querySelectorAll('[data-camera]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sceneApi?.setCameraPreset(btn.dataset.camera);
    });
  });

  document.getElementById('btn-toggle-scan')?.addEventListener('click', () => sceneApi?.toggleScan());
  document.getElementById('btn-toggle-lamp')?.addEventListener('click', () => sceneApi?.toggleLamp());
  document.getElementById('btn-toggle-turbo')?.addEventListener('click', () => sceneApi?.toggleTurbo());
  document.getElementById('btn-toggle-orbit')?.addEventListener('click', () => sceneApi?.toggleAutoRotate());
  dockToggle?.addEventListener('click', toggleHud);

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (pdfModal?.classList.contains('open')) {
        closePdfModal();
      } else if (activeSection !== 'overview') {
        setSection('overview');
      }
    } else if ((e.key === 'h' || e.key === 'H') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        toggleHud();
      }
    }
  });
}

bootstrap();
