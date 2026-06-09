/* ============================================================
   LOADER
============================================================ */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
  }, 2000);
});

/* ============================================================
   CUSTOM CURSOR
============================================================ */
const cur  = document.getElementById('cursor');
const curF = document.getElementById('cursor-follower');
let mx = 0, my = 0, fx = 0, fy = 0;

document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

function animateCursor() {
  cur.style.left = mx + 'px';
  cur.style.top  = my + 'px';
  fx += (mx - fx) * 0.1;
  fy += (my - fy) * 0.1;
  curF.style.left = fx + 'px';
  curF.style.top  = fy + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

document.querySelectorAll('a, button').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cur.style.width  = '20px';
    cur.style.height = '20px';
    curF.style.width  = '50px';
    curF.style.height = '50px';
    curF.style.borderColor = 'rgba(6,182,212,.8)';
  });
  el.addEventListener('mouseleave', () => {
    cur.style.width  = '10px';
    cur.style.height = '10px';
    curF.style.width  = '36px';
    curF.style.height = '36px';
    curF.style.borderColor = 'rgba(124,58,237,.6)';
  });
});

/* ============================================================
   ANIMATED BACKGROUND CANVAS
============================================================ */
(function () {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, nodes = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  const COLS = ['#7c3aed','#2563eb','#06b6d4','#ec4899','#10b981'];

  class Node {
    constructor() { this.init(); }
    init() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.r  = Math.random() * 1.5 + 0.3;
      this.vx = (Math.random() - .5) * .3;
      this.vy = (Math.random() - .5) * .3;
      this.col = COLS[Math.floor(Math.random() * COLS.length)];
      this.a  = Math.random() * .4 + .05;
      this.life = Math.random() * 500;
      this.maxLife = 400 + Math.random() * 300;
    }
    update() {
      this.life++;
      if (this.life > this.maxLife) this.init();
      this.x += this.vx; this.y += this.vy;
      if (this.x < 0 || this.x > W) this.vx *= -1;
      if (this.y < 0 || this.y > H) this.vy *= -1;
    }
    get alpha() {
      const fade = Math.min(this.life / 40, 1, (this.maxLife - this.life) / 40);
      return this.a * fade;
    }
  }

  function build() {
    nodes = [];
    const n = Math.min(Math.floor(W * H / 10000), 120);
    for (let i = 0; i < n; i++) nodes.push(new Node());
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // connections
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const d  = Math.hypot(dx, dy);
        if (d < 120) {
          ctx.beginPath();
          ctx.strokeStyle = '#7c3aed';
          ctx.globalAlpha = (1 - d / 120) * 0.06;
          ctx.lineWidth = .5;
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    // dots
    nodes.forEach(n => {
      n.update();
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = n.col;
      ctx.globalAlpha = n.alpha;
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { resize(); build(); });
  resize(); build(); draw();
})();

/* ============================================================
   NAVBAR
============================================================ */
const navbar   = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-links a');
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', scrollY > 60);
  let cur = '';
  sections.forEach(s => { if (scrollY >= s.offsetTop - 150) cur = s.id; });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${cur}`);
  });
}, { passive: true });

document.getElementById('hamburger').addEventListener('click', () => {
  document.querySelector('.nav-links').classList.toggle('open');
});
document.querySelectorAll('.nav-links a').forEach(a =>
  a.addEventListener('click', () => document.querySelector('.nav-links').classList.remove('open'))
);

/* ============================================================
   TYPING
============================================================ */
(function () {
  const el = document.getElementById('typing');
  const words = [
    'CSE (Data Science) Student',
    'Web Developer',
    'Problem Solver',
    'Data Science Enthusiast',
    'Future AI Engineer',
    'LeetCode Warrior'
  ];
  let wi = 0, ci = 0, del = false, last = 0;

  function type() {
    const w = words[wi];
    if (!del) {
      el.textContent = w.slice(0, ++ci);
      if (ci === w.length) { setTimeout(() => { del = true; raf(); }, 2200); return; }
    } else {
      el.textContent = w.slice(0, --ci);
      if (ci === 0) { del = false; wi = (wi + 1) % words.length; }
    }
    raf();
  }
  function raf(ts = 0) {
    const delay = del ? 45 : 75;
    if (ts - last >= delay) { last = ts; type(); }
    else requestAnimationFrame(raf);
  }
  setTimeout(() => requestAnimationFrame(raf), 2200);
})();

/* ============================================================
   HERO STATS COUNTER (immediate on load)
============================================================ */
document.querySelectorAll('.stat-num').forEach(el => {
  const target = +el.getAttribute('data-val');
  const start  = performance.now();
  const dur    = 2000;
  function upd(now) {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = Math.floor((1 - Math.pow(1-p, 3)) * target);
    if (p < 1) requestAnimationFrame(upd);
    else el.textContent = target;
  }
  setTimeout(() => requestAnimationFrame(upd), 2300);
});

/* ============================================================
   SCROLL REVEAL
============================================================ */
(function () {
  const map = [
    ['.sec-label',    'reveal'],
    ['.sec-title',    'reveal'],
    ['.contact-sub',  'reveal'],
    ['.skill-card',   'reveal'],
    ['.proj-card',    'reveal'],
    ['.ach-card',     'reveal'],
    ['.c-item',       'reveal-l'],
    ['.contact-form', 'reveal-r'],
    ['.about-img-side','reveal-l'],
    ['.about-text-side','reveal-r'],
    ['.edu-card',     'reveal'],
  ];
  map.forEach(([sel, cls]) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add(cls);
      if (i > 0 && i <= 4) el.classList.add(`d${i}`);
    });
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal, .reveal-l, .reveal-r').forEach(el => io.observe(el));
})();

/* ============================================================
   SKILL BAR ANIMATION
============================================================ */
(function () {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const fill = e.target;
        fill.style.width = fill.dataset.w + '%';
        setTimeout(() => fill.classList.add('done'), 1500);
        io.unobserve(fill);
      }
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('.sk-fill').forEach(f => io.observe(f));
})();

/* ============================================================
   ACHIEVEMENT COUNTER
============================================================ */
(function () {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const el = e.target;
        const target = +el.dataset.target;
        const start  = performance.now();
        const dur    = 1800;
        function upd(now) {
          const p = Math.min((now - start) / dur, 1);
          el.textContent = Math.floor((1 - Math.pow(1-p, 4)) * target);
          if (p < 1) requestAnimationFrame(upd);
          else el.textContent = target;
        }
        requestAnimationFrame(upd);
        io.unobserve(el);
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.ach-count').forEach(c => io.observe(c));
})();

/* ============================================================
   3D TILT EFFECT
============================================================ */
document.querySelectorAll('[data-tilt]').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r  = card.getBoundingClientRect();
    const x  = (e.clientX - r.left) / r.width  - .5;
    const y  = (e.clientY - r.top)  / r.height - .5;
    card.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateZ(10px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ============================================================
   CONTACT FORM
============================================================ */
document.getElementById('contact-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const note = document.getElementById('form-note');
  const n = this.name.value.trim();
  const em = this.email.value.trim();
  const msg = this.message.value.trim();

  if (!n || !em || !msg) { note.style.color='#ec4899'; note.textContent='⚠ Please fill all required fields.'; return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { note.style.color='#ec4899'; note.textContent='⚠ Enter a valid email.'; return; }

  const btn = this.querySelector('button');
  btn.querySelector('.btn-text').innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  btn.disabled = true;

  setTimeout(() => {
    note.style.color = '#10b981';
    note.textContent = '✓ Message sent! I\'ll reply soon.';
    this.reset();
    btn.querySelector('.btn-text').innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
    btn.disabled = false;
    setTimeout(() => note.textContent = '', 5000);
  }, 1400);
});

/* ============================================================
   FOOTER YEAR
============================================================ */
document.getElementById('year').textContent = new Date().getFullYear();
window.dispatchEvent(new Event('scroll'));
