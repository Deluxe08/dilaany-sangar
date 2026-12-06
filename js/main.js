import { PARTS, NET_NAMES, buildBoard } from './pcb.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- moving gears background ----------
// Gears spin with CSS (GPU, nearly free). Scrolling speeds them up; the mouse shifts them slightly.
function gearPath(teeth, R, r, hole) {
  const step = (Math.PI * 2) / teeth, pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    for (const [f, rad] of [[0, r], [0.12, R], [0.38, R], [0.5, r]]) {
      const t = a + f * step; pts.push(`${(Math.cos(t) * rad).toFixed(1)},${(Math.sin(t) * rad).toFixed(1)}`);
    }
  }
  return `M${pts.join('L')}Z M${hole},0 A${hole},${hole} 0 1,0 ${-hole},0 A${hole},${hole} 0 1,0 ${hole},0Z`;
}
// [left %, top %, size px, teeth, direction, seconds, depth]
const GEARS = [
  [6, 14, 220, 16, 1, 60, 0.6], [17.2, 31, 130, 10, -1, 37.5, 0.6],
  [88, 8, 170, 14, -1, 52, 1], [80, 62, 260, 20, 1, 75, 0.4], [91, 78, 140, 11, -1, 41, 0.4],
  [3, 72, 150, 12, 1, 45, 0.8], [48, 92, 120, 9, -1, 34, 1.1],
];
const bg = $('#bg');
bg.innerHTML = GEARS.map(([x, y, s, n, d, t, z]) =>
  `<div class="gear" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;--z:${z}">
     <svg viewBox="-50 -50 100 100" style="animation-duration:${t}s;animation-direction:${d > 0 ? 'normal' : 'reverse'}">
       <path d="${gearPath(n, 48, 40, 12)}" fill-rule="evenodd"/><circle r="26" class="spoke"/></svg></div>`).join('');
if (!reduce) {
  const anims = () => bg.getAnimations({ subtree: true });
  let lastY = scrollY, rate = 1, ticking = false;
  const settle = () => {
    rate += (1 - rate) * 0.06;
    anims().forEach(a => (a.playbackRate = rate));
    if (Math.abs(rate - 1) > 0.02) requestAnimationFrame(settle); else ticking = false;
  };
  addEventListener('scroll', () => {
    const v = Math.abs(scrollY - lastY); lastY = scrollY;
    rate = Math.min(12, Math.max(rate, 1 + v * 0.25));
    if (!ticking) { ticking = true; requestAnimationFrame(settle); }
  }, { passive: true });
  let mx = 0, my = 0, pending = false;
  addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5;
    if (!pending) { pending = true; requestAnimationFrame(() => { bg.style.setProperty('--mx', mx); bg.style.setProperty('--my', my); pending = false; }); }
  }, { passive: true });
}

// ---------- YouTube: thumbnail first, real player only on click ----------
function ytFacade(el) {
  const id = el.dataset.yt;
  el.innerHTML = `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy"><span class="play"></span>`;
  el.classList.add('yt'); el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', 'Play video');
  const go = () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; f.title = 'Video';
    el.replaceChildren(f);
  };
  el.addEventListener('click', go, { once: true });
  el.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
}

// ---------- side panel ----------
const drawer = $('.drawer'), body = $('.dr-body'), scrim = $('.scrim');
let lastFocus = null;
function openPanel(key) {
  const t = document.getElementById('d-' + key); if (!t) return false;
  body.replaceChildren(t.content.cloneNode(true));
  $$('img', body).forEach(i => { i.loading = 'lazy'; i.decoding = 'async'; });
  $$('.yt-embed', body).forEach(ytFacade);
  $$('[data-d]', body).forEach(b => b.addEventListener('click', e => { e.preventDefault(); openPanel(b.dataset.d); }));
  $$('[data-close]', body).forEach(a => a.addEventListener('click', closePanel));
  body.scrollTop = 0;
  if (!drawer.classList.contains('open')) lastFocus = document.activeElement;
  drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); scrim.hidden = false;
  document.documentElement.classList.add('lock');
  requestAnimationFrame(() => scrim.classList.add('on'));
  $('.dr-close').focus({ preventScroll: true });
  return true;
}
function closePanel() {
  drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); scrim.classList.remove('on');
  document.documentElement.classList.remove('lock');
  setTimeout(() => { scrim.hidden = true; body.replaceChildren(); }, 300); // also stops any playing video
  lastFocus && lastFocus.focus({ preventScroll: true });
}
$$('main [data-d]').forEach(b => b.addEventListener('click', e => { if (openPanel(b.dataset.d)) e.preventDefault(); }));
$('.dr-close').onclick = closePanel; scrim.onclick = closePanel;
addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('open')) closePanel(); });

// ---------- experience: scroll-driven timeline ----------
const xp = $('.xp'), fill = $('.xp-fill');
let xpTick = false;
function xpUpdate() {
  xpTick = false;
  const r = xp.getBoundingClientRect(), mid = innerHeight * 0.55;
  const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
  fill.style.transform = `scaleY(${p})`;
}
addEventListener('scroll', () => { if (!xpTick) { xpTick = true; requestAnimationFrame(xpUpdate); } }, { passive: true });
xpUpdate();
const centerIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('active', e.isIntersecting)), { rootMargin: '-45% 0px -45% 0px' });
$$('.xp-item, .xp-group').forEach(el => centerIO.observe(el));

// ---------- PCB board ----------
const svg = $('#board'), tip = $('#tip'), wrap = $('.board-wrap');
buildBoard(svg);
const parts = $$('.part', svg), traces = $$('.tr', svg);
let pinned = null;
function show(i, ev) {
  const p = PARTS[i];
  svg.classList.add('focus');
  parts.forEach(g => g.classList.toggle('hl', +g.dataset.i === i));
  traces.forEach(t => t.classList.toggle('hl', p.nets.includes(t.dataset.n)));
  tip.querySelector('.mono').textContent = (p.mine ? '★ my change · ' : '') + 'nets: ' + p.nets.map(n => NET_NAMES[n]).join(', ');
  tip.querySelector('h4').textContent = p.name;
  tip.querySelector('.what').textContent = p.what;
  tip.querySelector('.how').textContent = p.how;
  tip.hidden = false;
  place(ev);
}
function place(ev) {
  const wr = wrap.getBoundingClientRect();
  let x, y;
  if (ev && ev.clientX != null) { x = ev.clientX - wr.left + 18; y = ev.clientY - wr.top + 18; }
  else { const b = ev.target.getBoundingClientRect(); x = b.right - wr.left + 10; y = b.top - wr.top; }
  const tw = tip.offsetWidth, th = tip.offsetHeight, maxX = svg.getBoundingClientRect().right - wr.left;
  if (x + tw > maxX) x = Math.max(8, x - tw - 36);
  if (y + th > wr.height) y = Math.max(8, wr.height - th - 8);
  tip.style.transform = `translate(${x}px,${y}px)`;
}
function hide() {
  if (pinned != null) return;
  svg.classList.remove('focus'); tip.hidden = true;
  parts.forEach(g => g.classList.remove('hl')); traces.forEach(t => t.classList.remove('hl'));
}
parts.forEach(g => {
  const i = +g.dataset.i;
  g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && pinned == null) show(i, e); });
  g.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && pinned == null) place(e); });
  g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hide(); });
  g.addEventListener('click', e => { e.stopPropagation(); if (pinned === i) { pinned = null; hide(); } else { pinned = null; show(i, e); pinned = i; } });
  g.addEventListener('focus', () => show(i, { target: g }));
  g.addEventListener('blur', () => { pinned = null; hide(); });
});
svg.addEventListener('click', () => { pinned = null; hide(); });

const mineBtn = document.createElement('button');
mineBtn.className = 'btn sm mine-btn'; mineBtn.textContent = '★ Highlight my changes'; mineBtn.setAttribute('aria-pressed', 'false');
mineBtn.onclick = () => { const on = svg.classList.toggle('show-mine'); mineBtn.setAttribute('aria-pressed', on); };
$('.board-side').prepend(mineBtn);
// animate current flow only while the board is on screen
new IntersectionObserver(([e]) => svg.classList.toggle('live', e.isIntersecting && !reduce)).observe(svg);

// ---------- reveal on scroll ----------
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
$$('.section > h2, .card, .xp-item, .award, .chg, .board-wrap').forEach(el => { el.classList.add('reveal'); io.observe(el); });

$('#yr').textContent = new Date().getFullYear();

// ---------- factory scene: conveyor belt + robot arm picking boxes (pure SVG + CSS) ----------
const FACTORY = `<svg viewBox="0 0 620 300">
  <g class="belt"><rect x="20" y="212" width="400" height="26" rx="13"/><path class="belt-top" d="M33 212H407"/><path class="belt-bot" d="M33 238H407"/>
    <g class="roller" style="transform-origin:33px 225px"><circle cx="33" cy="225" r="9"/><path d="M27 225h12M33 219v12"/></g>
    <g class="roller" style="transform-origin:220px 225px"><circle cx="220" cy="225" r="9"/><path d="M214 225h12M220 219v12"/></g>
    <g class="roller" style="transform-origin:407px 225px"><circle cx="407" cy="225" r="9"/><path d="M401 225h12M407 219v12"/></g>
    <path d="M60 238v40M380 238v40M40 278h360"/></g>
  <g class="eye"><rect x="372" y="160" width="12" height="20" rx="2"/><path class="beam" d="M378 180v30"/></g>
  <g class="box b1"><rect x="-12" y="186" width="24" height="24" rx="2"/><path d="M-12 194h24M0 186v8"/></g>
  <g class="pallet"><path d="M548 262h76M552 262v8M620 262v8"/><rect x="556" y="238" width="24" height="24" rx="2"/><rect x="584" y="238" width="24" height="24" rx="2"/><rect class="dropped" x="570" y="214" width="24" height="24" rx="2"/></g>
  <g class="robot"><rect x="456" y="250" width="48" height="16" rx="3"/><path d="M466 250l6-80h16l6 80"/>
    <g class="upper"><path d="M480 170V80"/><circle cx="480" cy="170" r="10"/>
      <g class="fore"><path d="M480 80V-6"/><circle cx="480" cy="80" r="8"/><path class="grip" d="M470 -6h20M472 -6v-8M488 -6v-8"/>
        <rect class="carried" x="468" y="-36" width="24" height="24" rx="2"/></g></g></g>
</svg>`;
$$('.factory').forEach(f => { f.innerHTML = FACTORY; new IntersectionObserver(([e]) => f.classList.toggle('live', e.isIntersecting && !reduce)).observe(f); });

// nav: transparent over the hero, solid once you scroll
const nav = $('.nav');
const navCheck = () => nav.classList.toggle('scrolled', scrollY > 40);
addEventListener('scroll', navCheck, { passive: true }); navCheck();
