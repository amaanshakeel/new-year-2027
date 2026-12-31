'use strict';
/* ===== Configuration ===== */
const CONFIG = {
  targetDate: '2027-01-01T00:00:00+05:00', // midnight, Pakistan Standard Time
  developmentMode: false,   // keep false when deployed
  testCountdownSeconds: 10, // used only in development mode
  forceCelebration: false   // used only in development mode
};

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const GOLD = ['#F7E7B0', '#FFD700', '#F5C542'];
const COLORS = [...GOLD, '#FF4D4D', '#9B59B6', '#4169E1', '#FFFFFF', '#C0C0C0'];

const fxC = $('fireworks'), fx = fxC.getContext('2d');
const txC = $('text'), tx = txC.getContext('2d');
let W = 0, H = 0, DPR = 1, small = false;

/* ===== Background sky ===== */
const sky = document.createElement('canvas');
let twinkles = [], motes = [], shooting = null;

function buildSky() {
  sky.width = W * DPR; sky.height = H * DPR;
  const c = sky.getContext('2d');
  c.scale(DPR, DPR);
  const count = Math.min(2500, W * H / 500);
  for (let i = 0; i < count; i++) {
    c.fillStyle = `rgba(255,255,255,${rand(.1, .6)})`;
    const s = rand(.4, 1.3);
    c.fillRect(rand(0, W), rand(0, H), s, s);
  }
  twinkles = Array.from({ length: small ? 70 : 160 }, () => ({ x: rand(0, W), y: rand(0, H), r: rand(.6, 1.7), p: rand(0, 6.3), s: rand(.8, 3) }));
  motes = Array.from({ length: small ? 25 : 60 }, () => ({ x: rand(0, W), y: rand(0, H), r: rand(.6, 2), v: rand(4, 16), p: rand(0, 6.3) }));
}

function dot(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }

function drawSky(t, dt) {
  fx.globalAlpha = 1;
  fx.clearRect(0, 0, W, H);
  fx.drawImage(sky, 0, 0, W, H);
  fx.fillStyle = '#fff';
  for (const s of twinkles) { fx.globalAlpha = .2 + .8 * Math.abs(Math.sin(s.p + t * s.s)); dot(fx, s.x, s.y, s.r); }
  fx.fillStyle = '#F5C542';
  for (const m of motes) {
    if (!REDUCED) m.y -= m.v * dt;
    if (m.y < -5) { m.y = H + 5; m.x = rand(0, W); }
    fx.globalAlpha = .35; dot(fx, m.x + Math.sin(t + m.p) * 8, m.y, m.r);
  }
  updateShootingStar(dt);
}

function updateShootingStar(dt) {
  if (!shooting && !REDUCED && Math.random() < dt / 5) shooting = { x: rand(0, W * .7), y: rand(0, H * .35), life: 1 };
  const s = shooting;
  if (!s) return;
  s.x += 520 * dt; s.y += 260 * dt; s.life -= dt * 1.2;
  if (s.life <= 0) { shooting = null; return; }
  line(s.x - 90, s.y - 45, s.x, s.y, '#fff', 1.6, s.life);
}

function line(x1, y1, x2, y2, color, width, alpha) {
  fx.globalAlpha = Math.max(0, Math.min(1, alpha));
  fx.strokeStyle = color; fx.lineWidth = width;
  fx.beginPath(); fx.moveTo(x1, y1); fx.lineTo(x2, y2); fx.stroke();
}

/* ===== Fireworks: launching, explosions, physics ===== */
let rockets = [], sparks = [], flash = 0, nextLaunch = 0, fireworksOn = false;
const maxSparks = () => REDUCED ? 250 : small ? 900 : 2200;

function launch() {
  const x = rand(W * .08, W * .92), ty = rand(H * .1, H * .5), time = rand(.9, 1.5);
  rockets.push({ x, y: H, vx: rand(-30, 30), vy: (ty - H) / time, t: time, color: pick(COLORS) });
}

function spark(x, y, angle, speed, color, o = {}) {
  if (sparks.length >= maxSparks()) return;
  sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, color,
    life: 1, decay: rand(.45, .8), g: 60, drag: 1.4, size: rand(1, 2.6), tail: .06, split: 0, ...o });
}

function explode(x, y, color, type = pick(['chrysanthemum', 'peony', 'ring', 'willow', 'multi', 'random'])) {
  const big = Math.random() < .15;
  const scale = (big ? 1.5 : rand(.7, 1.1)) * Math.min(1.2, Math.max(.65, W / 900));
  const n = Math.round((small ? 70 : 130) * (big ? 1.5 : 1));
  if (big && !REDUCED) flash = .16;
  for (let i = 0; i < n; i++) {
    const a = rand(0, 6.2832), v = Math.sqrt(Math.random()) * 260 * scale;
    switch (type) {
      case 'chrysanthemum': spark(x, y, a, v, color, { tail: .14 }); break;
      case 'peony': spark(x, y, a, rand(150, 220) * scale, color, { size: rand(2, 3.2), tail: .03 }); break;
      case 'ring': spark(x, y, i / n * 6.2832, 220 * scale, color, { g: 40 }); break;
      case 'willow': spark(x, y, a, v * .8, pick(GOLD), { decay: rand(.28, .4), g: 90, drag: 1, tail: .3, size: 1.3 }); break;
      case 'multi': spark(x, y, a, v, color, { split: i % 14 === 0 ? rand(.45, .7) : 0 }); break;
      default: spark(x, y, a, v, pick(COLORS));
    }
  }
}

function updateFireworks(dt) {
  if (fireworksOn && (nextLaunch -= dt) <= 0) {
    launch();
    if (!REDUCED && Math.random() < .2) { launch(); launch(); }
    nextLaunch = REDUCED ? rand(2, 3.5) : rand(.25, 1.1);
  }
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.x += r.vx * dt; r.y += r.vy * dt; r.t -= dt;
    if (Math.random() < .6) spark(r.x, r.y, rand(1.2, 1.9), rand(20, 60), '#F5C542', { decay: 2.2, size: 1 });
    if (r.t <= 0) { explode(r.x, r.y, r.color); rockets.splice(i, 1); }
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i], k = Math.exp(-p.drag * dt);
    p.vx *= k; p.vy = p.vy * k + p.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.life -= p.decay * dt;
    if (p.split && (p.split -= dt) <= 0) { // secondary explosion
      p.split = 0; p.life = 0;
      const c = pick(COLORS);
      for (let j = 0; j < 14; j++) spark(p.x, p.y, j / 14 * 6.2832, rand(60, 110), c, { decay: 1.1 });
    }
    if (p.life <= 0) { sparks[i] = sparks[sparks.length - 1]; sparks.pop(); }
  }
}

function drawFireworks(dt) {
  if (flash > 0) { fx.globalAlpha = flash; fx.fillStyle = '#8a7ad0'; fx.fillRect(0, 0, W, H); flash -= dt * .4; }
  fx.globalCompositeOperation = 'lighter';
  fx.lineCap = 'round';
  for (const r of rockets) line(r.x - r.vx * .09, r.y - r.vy * .09, r.x, r.y, '#fff2b0', 3, .9);
  for (const p of sparks) {
    const x = p.x - p.vx * p.tail, y = p.y - p.vy * p.tail;
    line(x, y, p.x, p.y, p.color, p.size * 3, p.life * .12); // glow
    line(x, y, p.x, p.y, p.color, p.size, p.life);
  }
  fx.globalCompositeOperation = 'source-over';
}

/* ===== Particle text: sampling, generation, formation ===== */
let letters = [], textTime = 0, textOn = false, revealed = false, textJob = 0;

const sprites = ['#FFF4BD', '#FFD700', '#F5A623'].map(color => {
  const s = document.createElement('canvas'); s.width = s.height = 24;
  const c = s.getContext('2d');
  c.shadowColor = color; c.shadowBlur = 8; c.fillStyle = color;
  dot(c, 12, 12, 4); dot(c, 12, 12, 3);
  return s;
});

function sampleText() {
  const o = document.createElement('canvas'); o.width = W; o.height = H;
  const c = o.getContext('2d', { willReadFrequently: true });
  const portrait = W < H;
  const words = portrait ? ['HAPPY', 'NEW YEAR', '2027'] : ['HAPPY NEW YEAR', '2027'];
  const area = H * .68; // the lower part is for the message
  const sizes = words.map(word => {
    c.font = '900 100px Cinzel, Georgia, serif';
    const fit = W * (word === '2027' ? .82 : .9) / c.measureText(word).width * 100;
    return Math.min(fit, area * (word === '2027' ? .42 : portrait ? .18 : .24));
  });
  const total = sizes.reduce((a, b) => a + b * 1.12, 0);
  let y = Math.max(8, (area - total) / 2);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
  const bands = words.map((word, i) => {
    const h = sizes[i] * 1.12;
    c.font = `900 ${sizes[i]}px Cinzel, Georgia, serif`;
    c.fillText(word, W / 2, y + h / 2);
    y += h;
    return { end: y, year: word === '2027' };
  });
  const data = c.getImageData(0, 0, W, H).data;
  const limit = REDUCED ? 1400 : small ? 1500 : 2600;
  let points = [], step = 2;
  do {
    step++; points = [];
    for (let py = 0; py < H; py += step)
      for (let px = 0; px < W; px += step)
        if (data[(py * W + px) * 4 + 3] > 128) points.push({ x: px, y: py });
  } while (points.length > limit);
  return { points, step, bands };
}

async function formText() {
  const job = ++textJob;
  try { await Promise.race([document.fonts.load('900 100px Cinzel'), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* fallback font */ }
  if (job !== textJob) return;
  const { points, step, bands } = sampleText();
  letters = points.map(p => {
    const band = bands.findIndex(b => p.y < b.end);
    const a = rand(0, 6.2832), d = rand(40, Math.max(W, H) * .45);
    return { tx: p.x, ty: p.y, sx: W / 2 + Math.cos(a) * d, sy: H * .35 + Math.sin(a) * d,
      delay: (bands[band]?.year ? 2 : .4) + rand(0, .9), dur: rand(1.6, 2.6),
      size: step * rand(2.6, 3.3), sprite: sprites[Math.min(2, Math.max(0, band))], p: rand(0, 6.3) };
  });
  textTime = REDUCED ? 10 : 0;
  textOn = true;
}

function drawText(dt) {
  tx.clearRect(0, 0, W, H);
  if (!textOn) return;
  textTime += dt;
  for (const l of letters) {
    const k = Math.min(1, Math.max(0, (textTime - l.delay) / l.dur));
    const e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; // easeInOutCubic
    const w = k === 1 && !REDUCED ? Math.sin(textTime * 2 + l.p) * .8 : 0;
    const x = l.sx + (l.tx - l.sx) * e + w, y = l.sy + (l.ty - l.sy) * e - w;
    tx.globalAlpha = k ? 1 : .6;
    tx.drawImage(l.sprite, x - l.size / 2, y - l.size / 2, l.size, l.size);
  }
  if (textTime > 4 && letters.length) { // sparkles around the greeting
    tx.fillStyle = '#fff';
    for (let i = 0; i < 12; i++) {
      const l = letters[i * 97 % letters.length];
      const s = Math.max(0, Math.sin(textTime * 3 + i * 1.7)) * 7;
      const x = l.tx + Math.sin(i * 7) * 14, y = l.ty + Math.cos(i * 5) * 14;
      tx.globalAlpha = .9;
      tx.fillRect(x - s, y - .5, s * 2, 1); tx.fillRect(x - .5, y - s, 1, s * 2);
    }
  }
  tx.globalAlpha = 1;
  if (!revealed && textTime > 5) { revealed = true; $('greeting').classList.add('show'); }
}

/* ===== Canvas sizing and animation loop ===== */
function resize() {
  W = innerWidth; H = innerHeight; small = W < 700;
  DPR = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
  for (const [c, ctx] of [[fxC, fx], [txC, tx]]) {
    c.width = W * DPR; c.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  buildSky();
}

let frame = 0, last = 0, clock = 0;
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0);
  last = now; clock += dt;
  drawSky(clock, dt);
  updateFireworks(dt); drawFireworks(dt);
  drawText(dt);
  frame = requestAnimationFrame(loop);
}

/* ===== Countdown and celebration sequence ===== */
let timer = 0, target = 0, delays = [];
const later = (fn, ms) => delays.push(setTimeout(fn, ms));

function tick() {
  const left = Math.max(0, Math.ceil((target - Date.now()) / 1000));
  const parts = { days: left / 86400, hours: left / 3600 % 24, minutes: left / 60 % 60, seconds: left % 60 };
  for (const [id, v] of Object.entries(parts)) {
    const el = $(id), text = String(Math.floor(v)).padStart(2, '0');
    if (el.textContent !== text) {
      el.textContent = text;
      el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick');
    }
  }
  if (!left) { clearInterval(timer); transition(); }
}

function transition() {
  $('countdown').classList.add('gone');
  $('veil').classList.add('on');
  later(celebrate, 1400);
}

function celebrate() {
  $('countdown').hidden = true;
  $('veil').classList.remove('on');
  $('greeting').hidden = false;
  fireworksOn = true;
  explode(W / 2, H * .35, '#FFD700', 'chrysanthemum'); // golden opening burst
  later(formText, 500);
}

function reset() {
  clearInterval(timer); delays.forEach(clearTimeout); delays = [];
  textJob++; rockets = []; sparks = []; letters = [];
  textOn = revealed = fireworksOn = false; flash = 0;
  $('greeting').classList.remove('show'); $('greeting').hidden = true;
  $('veil').classList.remove('on');
  $('countdown').classList.remove('gone'); $('countdown').hidden = true;
}

function start() {
  reset();
  const dev = CONFIG.developmentMode;
  target = dev ? Date.now() + CONFIG.testCountdownSeconds * 1000 : Date.parse(CONFIG.targetDate);
  if ((dev && CONFIG.forceCelebration) || Date.now() >= target) return celebrate();
  $('countdown').hidden = false;
  tick();
  timer = setInterval(tick, 250); // checks often so midnight is not late
}

/* ===== Events and development mode ===== */
let resizeTimer;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const changed = innerWidth !== W || Math.abs(innerHeight - H) > 100; // ignore mobile address bar
    if (!changed) return;
    resize();
    if (textOn) formText().then(() => { textTime = 10; });
  }, 200);
});

document.addEventListener('visibilitychange', () => {
  cancelAnimationFrame(frame);
  if (!document.hidden) { last = performance.now(); frame = requestAnimationFrame(loop); }
});

if (CONFIG.developmentMode) {
  addEventListener('keydown', e => {
    const key = e.key.toLowerCase();
    if (key === 'r') start();
    if (key === 'f') { reset(); fireworksOn = true; }
    if (key === 't') { reset(); formText(); }
  });
}

/* ===== Visitor name (saved in this browser) ===== */
const NAME_KEY = 'ny2027-name';
let askTimer = 0;

function savedName() {
  try { return localStorage.getItem(NAME_KEY) || ''; } catch (e) { return ''; }
}

function greet(name) {
  clearTimeout(askTimer);
  $('ask').hidden = true;
  if (name) { $('hello').textContent = `Happy New Year, ${name}!`; $('hello').hidden = false; }
  start();
}

$('ask').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('name').value.trim();
  try { if (name) localStorage.setItem(NAME_KEY, name); } catch (err) { /* storage blocked */ }
  greet(name);
});
$('skip').addEventListener('click', () => greet(''));
// If nobody types, continue automatically
$('name').addEventListener('input', () => clearTimeout(askTimer));

resize();
const known = (new URLSearchParams(location.search).get('name') || savedName()).trim().slice(0, 30);
if (known) greet(known);
else {
  $('ask').hidden = false;
  askTimer = setTimeout(() => greet(''), 12000);
}
frame = requestAnimationFrame(loop);
