// =========================================================
// Footer year
// =========================================================
document.getElementById('year').textContent = new Date().getFullYear();

// =========================================================
// Cursor glow follow
// =========================================================
const cursorGlow = document.getElementById('cursorGlow');
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && cursorGlow) {
  window.addEventListener('mousemove', (e) => {
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';
  });

  // change glow color depending on what's hovered
  const glowTargets = [
    { selector: '.pill-c, [data-lang="c"], .filter-tab[data-filter="c"]', color: 'rgba(240,136,62,0.12)' },
    { selector: '.pill-cpp, [data-lang="cpp"], .filter-tab[data-filter="cpp"]', color: 'rgba(88,166,255,0.12)' },
    { selector: '.pill-py, [data-lang="python"], .filter-tab[data-filter="python"]', color: 'rgba(63,185,80,0.12)' },
  ];
  document.querySelectorAll('a, button, .project-card, .skill-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      const match = glowTargets.find(t => el.matches(t.selector));
      cursorGlow.style.background = `radial-gradient(circle, ${match ? match.color : 'rgba(88,166,255,0.10)'} 0%, rgba(0,0,0,0) 70%)`;
    });
    el.addEventListener('mouseleave', () => {
      cursorGlow.style.background = 'radial-gradient(circle, rgba(88,166,255,0.10) 0%, rgba(88,166,255,0.0) 70%)';
    });
  });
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
const navLinkEls = document.querySelectorAll('.nav-link');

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
