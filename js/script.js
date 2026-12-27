/* =========================================================
   Muhammad Sohail — Portfolio
   Vanilla JavaScript only. No libraries, no build step.
   ========================================================= */

(function () {
  'use strict';

  const doc = document.documentElement;
  const body = document.body;
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const THEME_KEY = 'sohail-theme-v2';
  const icon = (name, className = 'icon') => `<svg class="${className}" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;

  function initTheme() {
    const toggle = $('#themeToggle');
    const update = (theme) => {
      if (!toggle) return;
      const light = theme === 'light';
      toggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
      toggle.setAttribute('aria-pressed', String(light));
    };
    update(doc.dataset.theme || 'dark');
    toggle?.addEventListener('click', () => {
      const next = doc.dataset.theme === 'dark' ? 'light' : 'dark';
      doc.dataset.theme = next;
      update(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (error) { /* storage may be disabled */ }
    });
  }

  function initLoader() {
    const loader = $('#loader');
    const bar = $('#loaderBar');
    if (!loader) return;
    if (reduceMotion) { loader.remove(); body.classList.add('loaded'); return; }
    let progress = 0;
    const tick = () => {
      progress = Math.min(100, progress + Math.random() * 18 + 8);
      if (bar) bar.style.width = `${progress}%`;
      if (progress < 100) requestAnimationFrame(tick);
    };
    const finish = () => {
      if (!loader.isConnected) return;
      if (bar) bar.style.width = '100%';
      loader.classList.add('hidden'); body.classList.add('loaded');
      window.setTimeout(() => loader.remove(), 750);
    };
    tick();
    window.addEventListener('load', () => window.setTimeout(finish, 180), { once: true });
    window.setTimeout(finish, 1700);
  }

  function initScrollUI() {
    const header = $('#siteHeader'); const progress = $('#scrollProgress'); const backToTop = $('#backToTop');
    let scheduled = false;
    const update = () => {
      const top = window.scrollY || doc.scrollTop; const max = Math.max(0, doc.scrollHeight - doc.clientHeight);
      if (progress) progress.style.transform = `scaleX(${max ? top / max : 0})`;
      header?.classList.toggle('scrolled', top > 28); backToTop?.classList.toggle('visible', top > 650); scheduled = false;
    };
    window.addEventListener('scroll', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } }, { passive: true });
    backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
    update();
  }

  function initActiveNav() {
    const links = $$('.nav-link'); const sections = $$('main section[id]');
    if (!links.length || !sections.length || !('IntersectionObserver' in window)) return;
    const byId = new Map(links.map((link) => [link.getAttribute('href')?.slice(1), link]));
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.classList.remove('active')); byId.get(entry.target.id)?.classList.add('active');
    }), { rootMargin: '-42% 0px -50% 0px' });
    sections.forEach((section) => observer.observe(section));
  }

  function initMobileMenu() {
    const button = $('#menuToggle'); const menu = $('#mobileMenu'); if (!button || !menu) return;
    let open = false;
    const setOpen = (next) => {
      open = next; button.classList.toggle('open', open); menu.classList.toggle('open', open);
      button.setAttribute('aria-expanded', String(open)); button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.setAttribute('aria-hidden', String(!open)); body.classList.toggle('menu-open', open);
      if (open) menu.querySelector('a')?.focus();
    };
    button.addEventListener('click', () => setOpen(!open)); $$('a', menu).forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && open) setOpen(false); });
  }

  function initSkillTabs() {
    const tabs = $$('.skill-tab'); const panels = $$('.skill-panel'); if (!tabs.length) return;
    const activate = (tab) => {
      const panelId = tab.getAttribute('aria-controls');
      tabs.forEach((item) => { const active = item === tab; item.classList.toggle('active', active); item.setAttribute('aria-selected', String(active)); item.tabIndex = active ? 0 : -1; });
      panels.forEach((panel) => panel.classList.toggle('active', panel.id === panelId));
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (event) => {
        if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault(); const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        tabs[next].focus(); activate(tabs[next]);
      });
    });
  }

  function initReveals() {
    const elements = $$('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) { elements.forEach((element) => element.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver((entries, instance) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return; entry.target.classList.add('is-visible'); instance.unobserve(entry.target);
    }), { threshold: .12, rootMargin: '0px 0px -40px' });
    elements.forEach((element) => observer.observe(element));
  }

  function initTyping() {
    const target = $('#typingText'); if (!target || reduceMotion) return;
    const words = ['Full-Stack Development', 'Django Architecture', 'REST API Engineering', 'Technical SEO'];
    let word = 0; let position = words[0].length; let deleting = true;
    const tick = () => {
      const current = words[word]; position += deleting ? -1 : 1; target.textContent = current.slice(0, position);
      let delay = deleting ? 38 : 72;
      if (position === 0) { deleting = false; word = (word + 1) % words.length; delay = 420; }
      if (position === words[word].length && !deleting) { deleting = true; delay = 1500; }
      window.setTimeout(tick, delay);
    };
    window.setTimeout(tick, 1700);
  }

  function initTilt() {
    if (!finePointer) return;
    $$('[data-tilt]').forEach((element) => {
      if (reduceMotion && !element.matches('.about-photo')) return;
      element.addEventListener('pointermove', (event) => {
        const rect = element.getBoundingClientRect(); const x = (event.clientX - rect.left) / rect.width - .5; const y = (event.clientY - rect.top) / rect.height - .5;
        if (element.matches('.about-photo')) {
          element.style.setProperty('--tilt-x', `${x * 5}deg`);
          element.style.setProperty('--tilt-y', `${y * -5}deg`);
          element.style.setProperty('--cursor-x', `${x * 12}px`);
          element.style.setProperty('--cursor-y', `${y * 12}px`);
          element.style.setProperty('--hang-angle', `${x * 8}deg`);
          element.style.transform = `translate3d(${x * 12}px, ${y * 12}px, 0) perspective(900px) rotateZ(${x * 8}deg) rotateX(${y * -5}deg) rotateY(${x * 5}deg)`;
        } else {
          element.style.transform = `perspective(900px) rotateX(${y * -5}deg) rotateY(${x * 5}deg)`;
        }
      });
      element.addEventListener('pointerleave', () => {
        if (element.matches('.about-photo')) {
          element.style.setProperty('--tilt-x', '0deg');
          element.style.setProperty('--tilt-y', '0deg');
          element.style.setProperty('--cursor-x', '0px');
          element.style.setProperty('--cursor-y', '0px');
          element.style.removeProperty('--hang-angle');
          element.style.transform = '';
        } else {
          element.style.transform = '';
        }
      });
    });
  }

  function initImageSwing() {
    $$('[data-swing-image]').forEach((card) => {
      const swing = () => {
        card.classList.remove('swing');
        void card.offsetWidth;
        card.classList.add('swing');
      };
      card.addEventListener('click', swing);
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          swing();
        }
      });
      card.addEventListener('animationend', () => card.classList.remove('swing'));
    });
  }

  function initSpotlight() {
    const spotlight = $('#spotlight'); if (!spotlight || !finePointer || reduceMotion) return;
    let x = -300; let y = -300; let frame = 0;
    window.addEventListener('pointermove', (event) => { x = event.clientX; y = event.clientY; if (frame) return; frame = requestAnimationFrame(() => { spotlight.style.transform = `translate(${x}px, ${y}px)`; frame = 0; }); }, { passive: true });
  }

  function initParticles() {
    const canvas = $('#particles'); if (!canvas || reduceMotion || !finePointer) return;
    const context = canvas.getContext('2d'); const hero = canvas.closest('.hero'); if (!context || !hero) return;
    const particles = []; let width = 0; let height = 0; let raf = 0;
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2); width = hero.clientWidth; height = hero.clientHeight; canvas.width = width * ratio; canvas.height = height * ratio; context.setTransform(ratio, 0, 0, ratio, 0, 0); particles.length = 0;
      for (let i = 0; i < Math.min(34, Math.floor(width / 32)); i += 1) particles.push({ x: Math.random() * width, y: Math.random() * height, r: Math.random() * 1.7 + .5, vx: (Math.random() - .5) * .16, vy: (Math.random() - .5) * .16, a: Math.random() * .45 + .12 });
    };
    const draw = () => { context.clearRect(0, 0, width, height); particles.forEach((p) => { p.x = (p.x + p.vx + width) % width; p.y = (p.y + p.vy + height) % height; context.fillStyle = `rgba(140, 179, 29, ${p.a})`; context.beginPath(); context.arc(p.x, p.y, p.r, 0, Math.PI * 2); context.fill(); }); raf = requestAnimationFrame(draw); };
    resize(); draw(); window.addEventListener('resize', resize, { passive: true }); window.addEventListener('pagehide', () => cancelAnimationFrame(raf), { once: true });
  }

  const tools = [{ category: 'Independent browser tool', name: 'Mouse DPI Analyzer', description: 'A practical browser-based utility for checking mouse sensitivity and DPI measurements.', features: ['Interactive DPI measurement', 'Browser-based workflow', 'No installation required'], technologies: ['JavaScript', 'HTML5', 'CSS3'], image: 'https://image.thum.io/get/width/1200/crop/800/https://onlinemousedpianalyzer.com/', url: 'https://onlinemousedpianalyzer.com/' }];

  function renderTools() {
    const grid = $('#toolsGrid'); if (!grid) return;
    grid.innerHTML = tools.map((tool) => `<article class="tool-card reveal"><div class="tool-media"><div class="browser-frame"><div class="browser-bar"><span></span><span></span><span></span><span class="browser-url">onlinemousedpianalyzer.com</span></div><div class="shot"><img src="${tool.image}" alt="${tool.name} live website screenshot" loading="lazy" decoding="async"><div class="shot-fallback"><span>${tool.name}</span></div></div></div><span class="tool-float tool-float-1">Browser utility</span><span class="tool-float tool-float-2">Live</span></div><div class="tool-body"><span class="tool-cat">${tool.category}</span><h3>${tool.name}</h3><p>${tool.description}</p><ul class="tool-features">${tool.features.map((feature) => `<li>${feature}</li>`).join('')}</ul><div class="tool-chips">${tool.technologies.map((technology) => `<span class="tech-pill">${technology}</span>`).join('')}</div><div class="tool-actions"><a class="btn btn-primary btn-sm" href="${tool.url}" target="_blank" rel="noopener">Visit live tool ${icon('external')}</a></div></div></article>`).join('');
  }

  function escapeHtml(value) { return String(value ?? '').replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character])); }

  async function initGitHub() {
    const grid = $('#githubGrid'); const stats = $('#githubStats'); const note = $('#githubNote'); if (!grid) return;
    try {
      const response = await fetch('https://api.github.com/users/sohailkhansohail6300-bit/repos?sort=updated&per_page=6', { headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
      const repos = await response.json();
      grid.innerHTML = repos.map((repo) => `<article class="repo-card reveal"><div class="repo-head">${icon('github')}<span class="repo-lang">${escapeHtml(repo.language || 'Open source')}</span></div><h3 class="repo-name"><a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener">${escapeHtml(repo.name)}</a></h3><p class="repo-desc">${escapeHtml(repo.description || 'Public repository by Muhammad Sohail.')}</p><div class="repo-meta"><span>${icon('star')} ${repo.stargazers_count} stars</span><span>${icon('fork')} ${repo.forks_count} forks</span></div></article>`).join('');
      stats.textContent = `${repos.length} recently updated public repositories`; note.textContent = 'Repository data is loaded directly from the GitHub API.'; initReveals(); initTilt();
    } catch (error) {
      grid.innerHTML = '<p class="github-note">Repository data is temporarily unavailable.</p>'; stats.textContent = 'GitHub data could not be loaded right now.'; note.textContent = 'Visit the GitHub profile to browse the public repositories.';
    } finally { grid.setAttribute('aria-busy', 'false'); }
  }

  function initContactForm() {
    const form = $('#contactForm'); const status = $('#formStatus'); if (!form || !status) return;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); status.textContent = 'Please complete all required fields.'; return; }
      const data = new FormData(form); const endpoint = form.dataset.endpoint?.trim();
      if (endpoint) {
        status.textContent = 'Sending…';
        fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } }).then((response) => { if (!response.ok) throw new Error('Request failed'); status.textContent = 'Message sent successfully.'; form.reset(); }).catch(() => { status.textContent = 'Unable to send right now. Please email me directly.'; });
        return;
      }
      const subject = encodeURIComponent(data.get('subject')); const bodyText = encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`);
      status.textContent = 'Opening your email app…'; window.location.href = `mailto:sohailkhansohail629@gmail.com?subject=${subject}&body=${bodyText}`;
    });
  }

  function init() {
    initTheme(); initLoader(); initScrollUI(); initActiveNav(); initMobileMenu(); initSkillTabs(); initReveals(); initTyping(); initTilt(); initImageSwing(); initSpotlight(); initParticles(); renderTools(); initContactForm(); initGitHub();
    const year = $('#year'); if (year) year.textContent = String(new Date().getFullYear());
  }

  init();
}());
