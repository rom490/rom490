/* ===========================================================
   OM RAVAL — PORTFOLIO SCRIPT
   Content lives in the DATA section below. To add a certificate
   later, just add one object to the `certifications` array.
=========================================================== */

/* ---------------- DATA ---------------- */

const skills = {
  creative: [
    { name: 'Canva' },
    { name: 'Video Editing' },
    { name: 'Thumbnail Design' },
    { name: 'Poster Design' },
    { name: 'Presentation Design' },
  ],
  technical: [
    { name: 'Computer Hardware' },
    { name: 'Basic Computer Networking' },
    { name: 'Microsoft 365' },
    { name: 'Windows Troubleshooting' },
  ],
  ai: [
    { name: 'ChatGPT' },
    { name: 'AI Productivity Tools' },
    { name: 'AI Prompt Writing' },
    { name: 'AI Research' },
  ],
  learning: [
    { name: 'Python' },
    { name: 'C Programming' },
    { name: 'C++' },
    { name: 'HTML' },
    { name: 'CSS' },
    { name: 'JavaScript' },
  ],
};

const journey = [
  {
    stage: 'Completed',
    state: 'done',
    items: ['Canva', 'Video Editing', 'Microsoft 365', 'Networking Fundamentals', 'Computer Hardware Basics', 'AI Tools'],
  },
  {
    stage: 'Currently Learning',
    state: 'current',
    items: ['Python', 'C Programming', 'C++', 'HTML', 'CSS', 'JavaScript'],
  },
  {
    stage: 'Future Goals',
    state: 'future',
    items: ['Python Automation', 'Web Development', 'AI Development', 'Cyber Security', 'Cloud Computing'],
  },
];

// Add future certificates here — each object needs: title, organization, date, image, pdf.
// credentialId and validThrough are optional.
const certifications = [
  {
    title: 'Introduction to Cybersecurity',
    organization: 'Cisco Networking Academy',
    date: 'January 9, 2025',
    credentialId: '8213ec4b-21e1-4034-915e-02f16804354f',
    image: 'assets/certs/intro-cybersecurity.png',
    pdf: 'assets/certs/intro-cybersecurity.pdf',
  },
  {
    title: 'Introduction to Cybersecurity — Course Completion',
    organization: 'Cisco Networking Academy',
    date: 'January 9, 2025',
    image: 'assets/certs/intro-cybersecurity-completion.png',
    pdf: 'assets/certs/intro-cybersecurity-completion.pdf',
  },
  {
    title: 'Cyber Threat Management',
    organization: 'Cisco Networking Academy',
    date: 'March 13, 2025',
    image: 'assets/certs/cyber-threat-management.png',
    pdf: 'assets/certs/cyber-threat-management.pdf',
  },
  {
    title: 'C)SA1 — Certified Security Awareness 1',
    organization: 'Mile2 Cybersecurity Certifications',
    date: 'October 28, 2023',
    validThrough: 'October 27, 2026',
    credentialId: '25328-169-846-9343',
    image: 'assets/certs/mile2-security-awareness.png',
    pdf: 'assets/certs/mile2-security-awareness.pdf',
  },
];

/* ---------------- RENDER: SKILLS ---------------- */

function renderSkills() {
  const groups = document.querySelectorAll('#skills [data-reveal-group]');
  const order = ['creative', 'technical', 'ai', 'learning'];
  groups.forEach((grid, i) => {
    const key = order[i];
    const list = skills[key] || [];
    grid.innerHTML = list.map(s => `
      <div class="skill-card glass" data-reveal>
        <p class="skill-name">${escapeHtml(s.name)}</p>
        ${key === 'learning' ? '<span class="badge badge-learning">Currently Learning</span>' : ''}
      </div>
    `).join('');
  });
}

/* ---------------- RENDER: JOURNEY ---------------- */

function renderJourney() {
  const track = document.getElementById('journeyTrack');
  track.innerHTML = journey.map(stage => `
    <div class="journey-item is-${stage.state}" data-reveal>
      <p class="journey-stage">${escapeHtml(stage.stage)}</p>
      <div class="journey-tags">
        ${stage.items.map(item => `<span class="tag">${escapeHtml(item)}</span>`).join('')}
      </div>
    </div>
  `).join('');
}

/* ---------------- RENDER: PROJECTS (placeholders) ---------------- */

function renderProjects() {
  const grid = document.getElementById('projectsGrid');
  const placeholders = 3;
  grid.innerHTML = Array.from({ length: placeholders }).map(() => `
    <div class="project-card glass" data-reveal>
      <div class="plus">+</div>
      <span>Coming soon</span>
    </div>
  `).join('');
}

/* ---------------- RENDER: CERTIFICATIONS ---------------- */

function renderCertifications() {
  const grid = document.getElementById('certsGrid');
  const emptyNote = document.getElementById('certsEmptyNote');

  if (!certifications.length) {
    grid.innerHTML = '';
    emptyNote.hidden = false;
    return;
  }
  emptyNote.hidden = true;

  grid.innerHTML = certifications.map((cert, i) => `
    <article class="cert-card glass" data-reveal>
      <div class="cert-thumb">
        <img src="${cert.image}" alt="${escapeHtml(cert.title)} certificate" loading="lazy">
      </div>
      <div class="cert-body">
        <h3 class="cert-title">${escapeHtml(cert.title)}</h3>
        <p class="cert-org">${escapeHtml(cert.organization)}</p>
        <p class="cert-meta">${escapeHtml(cert.date)}${cert.validThrough ? ` · valid through ${escapeHtml(cert.validThrough)}` : ''}</p>
        <div class="cert-actions">
          <button class="btn btn-ghost" data-cert-view="${i}">View Certificate</button>
          <a class="btn btn-ghost" href="${cert.pdf}" target="_blank" rel="noopener">PDF</a>
        </div>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('[data-cert-view]').forEach(btn => {
    btn.addEventListener('click', () => openCertModal(certifications[Number(btn.dataset.certView)]));
  });
}

/* ---------------- CERT MODAL ---------------- */

function openCertModal(cert) {
  const modal = document.getElementById('certModal');
  document.getElementById('certModalImg').src = cert.image;
  document.getElementById('certModalImg').alt = `${cert.title} certificate`;
  document.getElementById('certModalTitle').textContent = cert.title;
  document.getElementById('certModalMeta').textContent =
    `${cert.organization} · ${cert.date}${cert.credentialId ? ` · ID ${cert.credentialId}` : ''}`;
  document.getElementById('certModalPdf').href = cert.pdf;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  modal.querySelector('.cert-modal-close').focus();
}

function closeCertModal() {
  const modal = document.getElementById('certModal');
  modal.hidden = true;
  document.body.style.overflow = '';
}

document.querySelectorAll('[data-close-modal]').forEach(el => el.addEventListener('click', closeCertModal));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeCertModal();
});

/* ---------------- UTIL ---------------- */

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ---------------- RENDER: HERO STATS (real counts, not invented) ---------------- */

function renderHeroStats() {
  const el = document.getElementById('heroStats');
  const totalSkills = Object.values(skills).reduce((sum, list) => sum + list.length, 0);
  const stats = [
    { num: String(totalSkills), label: 'skills tracked' },
    { num: String(certifications.length), label: 'certifications' },
    { num: '1', label: 'brand — RM0' },
  ];
  el.innerHTML = stats.map(s => `
    <div class="hero-stat">
      <span class="hero-stat-num">${escapeHtml(s.num)}</span>
      <span class="hero-stat-label">${escapeHtml(s.label)}</span>
    </div>
  `).join('');
}

/* ---------------- GLASS CARD SPOTLIGHT ---------------- */

function initCardSpotlight() {
  document.addEventListener('pointermove', e => {
    const card = e.target.closest ? e.target.closest('.glass') : null;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  });
}

/* ---------------- MOUSE GLOW ---------------- */

const glowCursor = document.getElementById('glowCursor');
window.addEventListener('pointermove', e => {
  glowCursor.style.setProperty('--x', `${e.clientX}px`);
  glowCursor.style.setProperty('--y', `${e.clientY}px`);
});

/* ---------------- TERMINAL TYPE-ON LINE ---------------- */

function typeTerminal() {
  const el = document.getElementById('terminalLine');
  const lines = [
    '> loading skills... creative_design, networking, ai_tools',
    '> status: BCA student, building in public',
    '> currently_learning: python, c++, javascript',
  ];
  let lineIndex = 0, charIndex = 0, deleting = false;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    el.textContent = lines[0];
    return;
  }

  function tick() {
    const current = lines[lineIndex];
    if (!deleting) {
      charIndex++;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(tick, 1800);
        return;
      }
      setTimeout(tick, 28);
    } else {
      charIndex--;
      el.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        lineIndex = (lineIndex + 1) % lines.length;
        setTimeout(tick, 400);
        return;
      }
      setTimeout(tick, 14);
    }
  }
  tick();
}

/* ---------------- NETWORK CANVAS BACKGROUND ---------------- */

function initNetworkCanvas() {
  const canvas = document.getElementById('networkCanvas');
  const ctx = canvas.getContext('2d');
  const hero = document.getElementById('hero');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let w, h, nodes = [];
  const NODE_COUNT = window.innerWidth < 700 ? 34 : 60;
  const LINK_DIST = 130;
  let mouse = { x: -9999, y: -9999 };

  function resize() {
    w = canvas.width = hero.offsetWidth;
    h = canvas.height = hero.offsetHeight;
  }

  function makeNodes() {
    nodes = Array.from({ length: NODE_COUNT }).map(() => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
    }));
  }

  function step() {
    ctx.clearRect(0, 0, w, h);
    nodes.forEach(n => {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
    });

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK_DIST) {
          ctx.strokeStyle = `rgba(76,123,255,${0.14 * (1 - d / LINK_DIST)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      const dm = Math.hypot(nodes[i].x - mouse.x, nodes[i].y - mouse.y);
      if (dm < 160) {
        ctx.strokeStyle = `rgba(155,92,255,${0.35 * (1 - dm / 160)})`;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }

    nodes.forEach(n => {
      ctx.fillStyle = 'rgba(245,246,250,0.55)';
      ctx.beginPath();
      ctx.arc(n.x, n.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    });

    if (!prefersReduced) requestAnimationFrame(step);
  }

  resize();
  makeNodes();
  window.addEventListener('resize', () => { resize(); makeNodes(); });
  hero.addEventListener('pointermove', e => {
    const rect = hero.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  hero.addEventListener('pointerleave', () => { mouse.x = -9999; mouse.y = -9999; });

  if (prefersReduced) { step(); } else { requestAnimationFrame(step); }
}

/* ---------------- SCROLL REVEAL ---------------- */

function initScrollReveal() {
  const targets = document.querySelectorAll('.section, [data-reveal]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  targets.forEach(t => observer.observe(t));
}

/* ---------------- NAV: active link + mobile toggle ---------------- */

function initNav() {
  const links = document.querySelectorAll('[data-nav]');
  const sections = Array.from(links).map(l => document.querySelector(l.getAttribute('href')));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const id = '#' + entry.target.id;
      const link = document.querySelector(`[data-nav][href="${id}"]`);
      if (!link) return;
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(s => s && observer.observe(s));

  const toggle = document.getElementById('navToggle');
  const navLinksEl = document.querySelector('.nav-links');
  toggle.addEventListener('click', () => {
    const open = navLinksEl.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  navLinksEl.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinksEl.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }));
}

/* ---------------- BACK TO TOP ---------------- */

function initBackToTop() {
  const btn = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 600);
  });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---------------- CONTACT FORM ---------------- */

function initContactForm() {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !emailOk || !message) {
      status.textContent = 'Please fill in every field with a valid email.';
      status.classList.add('error');
      return;
    }

    // No backend is connected yet — wire this up to a form service
    // (e.g. Formspree) or your own endpoint when ready to go live.
    status.classList.remove('error');
    status.textContent = `Thanks, ${name.split(' ')[0]}. This form isn't connected to an inbox yet — reach me directly by phone or LinkedIn above.`;
    form.reset();
  });
}

/* ---------------- INIT ---------------- */

document.addEventListener('DOMContentLoaded', () => {
  renderSkills();
  renderJourney();
  renderProjects();
  renderCertifications();
  renderHeroStats();
  typeTerminal();
  initNetworkCanvas();
  initScrollReveal();
  initNav();
  initBackToTop();
  initContactForm();
  initCardSpotlight();
});
