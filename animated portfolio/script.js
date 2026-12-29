// ===== ADD YOUR PROJECT MEDIA HERE =====
// youtube: paste the video link. github: paste the repo link.
// photos: file names, e.g. ["photos/noor1.jpg","photos/noor2.jpg"]
const MEDIA = {
  'health-sphere': { youtube: '', github: '', photos: [] },
  noor: { youtube: '', github: '', photos: [] },
  jolodhar: { youtube: '', github: '', photos: [] },
  edupath: { youtube: '', github: '', photos: [] },
  voting: { youtube: '', github: '', photos: [] },
};

const P = [
  [
    'Health Sphere AI',
    'Finalist at the International AI Builders Congress 2026 with Team_Aphelion. An AI healthcare solution for accessible user support.',
  ],
  [
    'Project Noor',
    'Co-developed an anonymous Bangla and English AI companion, with a privacy-first design. Deployed on Render.',
    'https://noor-x5ef.onrender.com',
  ],
  [
    'JOLODHAR',
    'Led a team of four to build smart drain monitoring and waterlogging prediction with ESP32, LoRa and ML, using 12 years of NASA climate data across 38 districts.',
  ],
  [
    'Edupath AI',
    'A personalised learning pathway prototype, built in 24 hours. Won a prize at Build with AI Hack Day.',
  ],
  [
    'Online Voting System',
    'A secure PHP and MySQL voting platform, deployed on a Linux VPS for faculty demonstration.',
  ],
];

const S = [
  ['Languages', 'Python, C, C++, PHP, JavaScript, SQL, 8086 Assembly'],
  ['Web and backend', 'HTML5, CSS3, REST APIs, MySQL, XAMPP, cPanel'],
  ['AI and ML', 'NLP, Scikit-learn, LLM API integration, prompt engineering'],
  ['Embedded and IoT', 'ESP32-WROVER, Arduino, LoRa, MQTT, sensors'],
  ['Security and tools', 'Cisco network security, Packet Tracer, Burp Suite, Linux, Git, LaTeX'],
];

proj.innerHTML = P.map(
  (p) =>
    `<article class="card box"><h3>${p[0]}</h3><p>${p[1]}</p><a href="#p-${
      Object.keys(MEDIA)[P.indexOf(p)]
    }">Click for more</a></article>`,
).join('');

skills.innerHTML = S.map(
  (s) => `<div class="tv box"><div><h3>${s[0]}</h3><p>${s[1]}</p></div></div>`,
).join('');

const d = document.querySelector('.door');
d.onclick = () => {
  d.classList.add('open');
  setTimeout(() => {
    hall.scrollIntoView();
    setTimeout(() => d.classList.remove('open'), 900);
  }, 1100);
};

const R = document.documentElement;

function setMode(m) {
  R.dataset.mode = m;
  mode.textContent = m === 'night' ? '☀ Day' : '☾ Night';
  try {
    localStorage.setItem('mode', m);
  } catch (e) {}
}

let m;
try {
  m = localStorage.getItem('mode');
} catch (e) {}

setMode(
  m ||
    (R.dataset.theme === 'dark' && 'night') ||
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day'),
);

mode.onclick = () => setMode(R.dataset.mode === 'night' ? 'day' : 'night');

const n = document.querySelector('h1');
n.setAttribute('aria-label', n.textContent);
n.innerHTML = [...n.textContent]
  .map(
    (c, i) =>
      `<span aria-hidden="true" style="animation-delay:${i * 0.06}s,${1 + i * 0.1}s">${c}</span>`,
  )
  .join('');

const o = new IntersectionObserver((es) =>
  es.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add('seen');
  }),
);
document.querySelectorAll('section>h2,.tv,.card').forEach((e) => o.observe(e));

const work = document.getElementById('work');
const line = document.getElementById('proj');
const page = document.getElementById('page');
let travel = 0;

function move() {
  line.style.transform = `translateX(${-Math.min(travel, Math.max(0, -work.getBoundingClientRect().top))}px)`;
}

function size() {
  travel = Math.max(0, line.offsetWidth - R.clientWidth);
  work.style.height = `${work.firstElementChild.offsetHeight + travel}px`;
  move();
}

addEventListener('scroll', move, { passive: true });
addEventListener('resize', size);
document.fonts.ready.then(size);
size();

line.addEventListener('focusin', (e) => {
  if (!e.target.matches(':focus-visible')) return;
  const c = e.target.closest('.card');
  work.firstElementChild.scrollLeft = 0;
  scrollTo({
    top: work.offsetTop + Math.min(travel, c.offsetLeft - line.firstElementChild.offsetLeft),
    behavior: 'instant',
  });
});

const link = (u, t) => `<a class="box btn" href="${u}" target="_blank" rel="noopener">${t}</a>`;
let opened = false;

function route() {
  const keys = Object.keys(MEDIA);
  const k = location.hash.slice(3);
  const i = location.hash.startsWith('#p-') ? keys.indexOf(k) : -1;

  page.hidden = i < 0;
  document.body.style.overflow = i < 0 ? '' : 'hidden';

  if (i < 0) {
    page.innerHTML = '';
    return;
  }

  const [name, text, live] = P[i];
  const m = MEDIA[k];
  const id = (m.youtube.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
  const video = !m.youtube
    ? '<div class="video box">Demo video coming soon</div>'
    : id && !/claude/.test(location.hostname)
      ? `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${id}" title="${name} demo" allow="fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>`
      : `<div class="video box">${link(m.youtube, 'Watch the demo on YouTube')}</div>`;

  page.innerHTML = `<div>
    <button class="box btn" id="back" style="font:inherit;color:inherit;cursor:pointer">Back to gallery</button>
    <h2>${name}</h2>
    <p>${text}</p>
    ${m.github ? link(m.github, 'View code on GitHub') : ''}
    ${live ? link(live, 'Visit the live app') : ''}
    <h3>Video</h3>
    ${video}
    <h3>Photos</h3>
    <div class="shots">${
      m.photos.length
        ? m.photos.map((s, n) => `<img src="${s}" alt="${name}, photo ${n + 1}">`).join('')
        : '<div>Photos coming soon</div>'
    }</div>
  </div>`;
  page.scrollTop = 0;

  const back = document.getElementById('back');
  back.focus({ preventScroll: true });
  back.onclick = () => {
    if (opened) {
      history.back();
    } else {
      history.replaceState(null, '', location.pathname + location.search);
      route();
      work.scrollIntoView();
    }
  };
}

addEventListener('hashchange', () => {
  opened = true;
  route();
});

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !page.hidden) document.getElementById('back').click();
});

route();
