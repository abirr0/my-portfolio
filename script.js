// =========================================================
// Footer year
// =========================================================
document.getElementById('year').textContent = new Date().getFullYear();

// =========================================================
// Day / night theme
// =========================================================
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('portfolio-theme');
const initialTheme = savedTheme === 'day' ? 'day' : 'night';

function setTheme(theme) {
  const isDay = theme === 'day';
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute('aria-pressed', String(isDay));
  const nextThemeLabel = `Switch to ${isDay ? 'night' : 'day'} mode`;
  themeToggle.setAttribute('aria-label', nextThemeLabel);
  themeToggle.title = nextThemeLabel;
}

setTheme(initialTheme);
themeToggle.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'day' ? 'night' : 'day';
  setTheme(nextTheme);
  localStorage.setItem('portfolio-theme', nextTheme);
});

// =========================================================
// Custom animated cursor
// =========================================================
const cursorTrail = document.getElementById('cursorTrail');
const cursorTrailPath = document.getElementById('cursorTrailPath');
const cursorDot = document.getElementById('cursorDot');
const cursorCapability = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

if (cursorTrail && cursorTrailPath && cursorDot) {
  let cursorEnabled = false;
  let pointerReady = false;
  let frameId = 0;
  let targetX = 0;
  let targetY = 0;
  let dotX = 0;
  let dotY = 0;
  let trailDrawLength = 0;
  const trailPoints = [];
  const trailLength = 120;

  function updateTrailPath() {
    if (trailDrawLength < 0.5) {
      cursorTrailPath.setAttribute('d', 'M 0 0');
      return;
    }

    const points = [{ x: 0, y: 0 }];
    let length = 0;
    let previous = { x: dotX, y: dotY };

    for (let index = trailPoints.length - 1; index >= 0; index--) {
      const sample = trailPoints[index];
      const dx = sample.x - previous.x;
      const dy = sample.y - previous.y;
      const segmentLength = Math.hypot(dx, dy);
      if (!segmentLength) continue;

      const ratio = Math.min(1, (trailDrawLength - length) / segmentLength);
      const x = previous.x + dx * ratio;
      const y = previous.y + dy * ratio;
      points.push({ x: x - dotX, y: y - dotY });
      length += segmentLength * ratio;
      previous = { x, y };
      if (length >= trailDrawLength) break;
    }

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let index = 1; index < points.length - 1; index++) {
      const point = points[index];
      const next = points[index + 1];
      path += ` Q ${point.x} ${point.y} ${(point.x + next.x) / 2} ${(point.y + next.y) / 2}`;
    }

    if (points.length > 1) {
      const tail = points[points.length - 1];
      path += ` L ${tail.x} ${tail.y}`;
      const gradient = document.getElementById('cursorTrailGradient');
      gradient?.setAttribute('x1', String(tail.x));
      gradient?.setAttribute('y1', String(tail.y));
      gradient?.setAttribute('x2', '0');
      gradient?.setAttribute('y2', '0');
    }
    cursorTrailPath.setAttribute('d', path);
  }

  function hideCursor() {
    pointerReady = false;
    cursorTrail.classList.remove('visible');
    cursorDot.classList.remove('visible', 'is-hovering');
    trailDrawLength = 0;
    trailPoints.length = 0;
    cursorTrailPath.setAttribute('d', 'M 0 0');
    document.body.classList.remove('custom-cursor-active');
    if (frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
  }

  function renderCursor() {
    frameId = 0;
    if (!cursorEnabled || !pointerReady || document.hidden) return;

    const pointerDx = targetX - dotX;
    const pointerDy = targetY - dotY;
    const distance = Math.hypot(pointerDx, pointerDy);
    const reducedMotion = reducedMotionPreference.matches;
    const dotEase = reducedMotion ? 1 : 0.28;

    dotX += pointerDx * dotEase;
    dotY += pointerDy * dotEase;
    const movementDistance = Math.hypot(pointerDx * dotEase, pointerDy * dotEase);
    if (!reducedMotion && movementDistance > 0.01) {
      const latest = trailPoints[trailPoints.length - 1];
      if (!latest || Math.hypot(dotX - latest.x, dotY - latest.y) > 0.5) {
        trailPoints.push({ x: dotX, y: dotY });
        if (trailPoints.length > 100) trailPoints.shift();
      }
    }

    cursorDot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
    const targetTrailLength = !reducedMotion && movementDistance > 0.01 ? trailLength : 0;
    const lengthEase = targetTrailLength ? 0.22 : 0.035;
    trailDrawLength += (targetTrailLength - trailDrawLength) * lengthEase;
    if (trailDrawLength < 0.5) trailDrawLength = 0;
    cursorTrail.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
    updateTrailPath();

    if (!reducedMotion && (distance > 0.1 || trailDrawLength > 0)) {
      frameId = requestAnimationFrame(renderCursor);
    } else {
      dotX = targetX;
      dotY = targetY;
      trailDrawLength = 0;
      updateTrailPath();
    }
  }

  function updateHoverTarget(event) {
    const target = event.target instanceof Element
      ? event.target.closest('a, button, .filter-pill, .filter-tab, [role="button"]')
      : null;
    cursorDot.classList.toggle('is-hovering', Boolean(target));
  }

  function onPointerMove(event) {
    if (event.pointerType === 'touch') {
      hideCursor();
      return;
    }
    if (document.hidden) return;
    targetX = event.clientX;
    targetY = event.clientY;

    if (!pointerReady) {
      dotX = targetX;
      dotY = targetY;
      trailPoints.length = 0;
      trailPoints.push({ x: dotX, y: dotY });
      pointerReady = true;
      cursorDot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      cursorTrail.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      cursorTrail.classList.add('visible');
      cursorDot.classList.add('visible');
      document.body.classList.add('custom-cursor-active');
    }

    updateHoverTarget(event);
    if (!frameId) frameId = requestAnimationFrame(renderCursor);
  }

  function onPointerLeave() {
    hideCursor();
  }

  function onResize() {
    if (!pointerReady) return;
    targetX = Math.min(Math.max(targetX, 0), window.innerWidth);
    targetY = Math.min(Math.max(targetY, 0), window.innerHeight);
    if (!frameId) frameId = requestAnimationFrame(renderCursor);
  }

  function onVisibilityChange() {
    if (document.hidden) hideCursor();
  }

  function disableCursor() {
    if (!cursorEnabled) return;
    cursorEnabled = false;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerenter', onPointerMove);
    window.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    hideCursor();
  }

  function updateCursorAvailability() {
    if (!cursorCapability.matches) {
      disableCursor();
      return;
    }
    if (cursorEnabled) return;

    cursorEnabled = true;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerenter', onPointerMove);
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  cursorCapability.addEventListener('change', updateCursorAvailability);
  reducedMotionPreference.addEventListener('change', () => {
    if (pointerReady && reducedMotionPreference.matches) {
      cursorTrail.style.opacity = '0';
    }
    if (pointerReady && !frameId) frameId = requestAnimationFrame(renderCursor);
  });
  updateCursorAvailability();
}

// =========================================================
// Typing effect (hero "role" line)
// =========================================================
const roles = [
  '"CSE Undergraduate"',
  '"C / C++ Developer"',
  '"Python Enthusiast"',
  '"Problem Solver"'
];
const typedEl = document.getElementById('typedRole');
let roleIndex = 0, charIndex = 0, deleting = false;

function typeLoop() {
  if (!typedEl) return;
  const current = roles[roleIndex];

  if (!deleting) {
    charIndex++;
    typedEl.textContent = current.slice(0, charIndex);
    if (charIndex === current.length) {
      deleting = true;
      setTimeout(typeLoop, 1400);
      return;
    }
  } else {
    charIndex--;
    typedEl.textContent = current.slice(0, charIndex);
    if (charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }
  setTimeout(typeLoop, deleting ? 40 : 70);
}
typeLoop();

// =========================================================
// Mobile nav toggle
// =========================================================
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle?.addEventListener('click', () => {
  navToggle.classList.toggle('open');
  navLinks.classList.toggle('open');
});
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navToggle?.classList.remove('open');
    navLinks?.classList.remove('open');
  });
});

// =========================================================
// Active nav link on scroll
// =========================================================
const sections = document.querySelectorAll('section[id]');
const navLinkEls = document.querySelectorAll('.nav-link[data-nav]');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinkEls.forEach(l => l.classList.remove('active'));
      const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
      active?.classList.add('active');
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });

sections.forEach(s => navObserver.observe(s));

// =========================================================
// Scroll reveal
// =========================================================
const revealEls = document.querySelectorAll('[data-reveal]');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealEls.forEach(el => revealObserver.observe(el));

// =========================================================
// Skill bar fill animation (triggers when skills section is visible)
// =========================================================
const skillBars = document.querySelectorAll('.skill-bar-fill');
const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const fill = entry.target.querySelector('.skill-bar-fill');
      if (fill) fill.style.width = fill.dataset.fill + '%';
    }
  });
}, { threshold: 0.4 });

document.querySelectorAll('.skill-card').forEach(card => skillObserver.observe(card));

// =========================================================
// Project filter tabs
// =========================================================
const filterTabs = document.querySelectorAll('.filter-tab');
const projectCards = document.querySelectorAll('.project-card');

filterTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    filterTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const filter = tab.dataset.filter;

    projectCards.forEach(card => {
      const show = filter === 'all' || card.dataset.lang === filter;
      card.classList.toggle('hidden', !show);
    });
  });
});

// =========================================================
// Avatar image fallback (if custom photo fails to load)
// =========================================================
const avatarImg = document.getElementById('avatarImg');
avatarImg?.addEventListener('error', () => {
  avatarImg.src = 'https://api.dicebear.com/7.x/initials/svg?seed=MA&backgroundColor=0d1117&textColor=58a6ff';
});
