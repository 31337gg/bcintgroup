/*! BC International Group — site scripts (vanilla JS, no dependencies) */
(function () {
  'use strict';

  var doc = document;
  var reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  /* ------------------------------------------------------------------
   * Mobile menu
   * ------------------------------------------------------------------ */
  var burger = doc.querySelector('.burger');
  var mobileNav = doc.querySelector('[data-when="menuOpen"]');

  function setMenu(open) {
    if (!burger || !mobileNav) return;
    mobileNav.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  /* ------------------------------------------------------------------
   * Contact dialog
   * ------------------------------------------------------------------ */
  var dialog = doc.querySelector('[data-when="popOn"]');
  var dialogForm = doc.querySelector('[data-when="popForm"]');
  var dialogSent = doc.querySelector('[data-when="popSent"]');
  var lastFocus = null;

  function openDialog() {
    if (!dialog) return;
    lastFocus = doc.activeElement;
    dialogForm.hidden = false;
    dialogSent.hidden = true;
    dialog.hidden = false;
    var first = dialog.querySelector('input, textarea') || dialog.querySelector('button');
    if (first) first.focus({ preventScroll: true });
  }

  function closeDialog() {
    if (!dialog || dialog.hidden) return;
    dialog.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function showSent() {
    dialogForm.hidden = true;
    dialogSent.hidden = false;
    var btn = dialogSent.querySelector('button');
    if (btn) btn.focus({ preventScroll: true });
  }

  doc.addEventListener('click', function (e) {
    var target = e.target.closest('[data-action]');
    if (!target) return;
    var action = target.getAttribute('data-action');
    if (action === 'close-pop' && target === dialog && e.target.closest('[data-stop]')) return;
    switch (action) {
      case 'open-pop': e.preventDefault(); openDialog(); break;
      case 'close-pop': closeDialog(); break;
      case 'toggle-menu': setMenu(mobileNav.hidden); break;
      case 'close-menu': setMenu(false); break;
      case 'menu-pop': setMenu(false); openDialog(); break;
    }
  });

  if (dialogForm) {
    dialogForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var endpoint = dialogForm.getAttribute('data-endpoint');
      if (!endpoint) { showSent(); return; }
      fetch(endpoint, { method: 'POST', body: new FormData(dialogForm), headers: { Accept: 'application/json' } })
        .then(function () { showSent(); dialogForm.reset(); })
        .catch(function () { showSent(); });
    });
  }

  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (dialog && !dialog.hidden) closeDialog();
    else if (mobileNav && !mobileNav.hidden) setMenu(false);
  });

  /* ------------------------------------------------------------------
   * Stats counters (rolling digits are pure CSS; JS only toggles the state)
   * ------------------------------------------------------------------ */
  var stats = doc.querySelector('[data-ref="stats"]');
  if (stats) {
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var en = entries[0];
        if (en.isIntersecting && en.intersectionRatio > 0.35) {
          if (!stats.classList.contains('is-on')) setTimeout(function () { stats.classList.add('is-on'); }, 60);
        } else if (!en.isIntersecting) {
          stats.classList.remove('is-on');
        }
      }, { threshold: [0, 0.35, 0.6] }).observe(stats);
    } else {
      stats.classList.add('is-on');
    }
  }

  /* ------------------------------------------------------------------
   * Shared scene code (demo-card timelines + globe)
   * ------------------------------------------------------------------ */
  var cfgEl = doc.getElementById('scene-config');
  if (!cfgEl) return; // pages without animated scenes (e.g. legal pages)
  var cfg = JSON.parse(cfgEl.textContent);
  var L = cfg.labels;

  function Scene(props) { this.props = props; }
  Scene.prototype = {
    flip(key, str) {
return str.split('').map((ch) => (ch === ',' ? { sep: true, dig: false, n: ',', y: 0 } : { sep: false, dig: true, n: ch, y: (+ch * 1.1).toFixed(2) }));
},

view(t) {
const on = (c) => (c ? 'on' : '');
// Dealers: 12 s loop
const ta = (t % 12000) / 1000, aOutB = ta >= 11.2, live = (c) => on(c && !aOutB);
const steps = [[5.4, 18650], [6.3, 19100], [7.2, 19550], [8.1, 19800]];
let price = 18200; steps.forEach(([s, v]) => { if (ta >= s) price = v; });
const ps = String(price);
const aSt = ta < 4.6 ? L[0] : ta < 9.2 ? L[1] : L[2];
// Wholesalers: 8 s loop, flip-clock counter
const tb = (t % 9000) / 1000;
const ez = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const T = tb < 0.4 ? 0 : tb < 3.4 ? 30 * ez((tb - 0.4) / 3) : tb < 7.2 ? 30 : tb < 8.7 ? 30 * (1 - ez((tb - 7.2) / 1.5)) : 0;
const carry = Math.max(0, (T % 10) - 9);
const roll = (p) => ({ sep: false, dig: true, n: '', y: (p * 1.1).toFixed(3) });
// Importers: 10 s loop
const tc = (t % 10000) / 1000, cOutB = tc >= 9.4;
const step = tc < 0.6 ? 0 : tc < 2 ? 1 : tc < 3.4 ? 2 : tc < 4.8 ? 3 : 4;
const go = tc >= 4.8 && tc < 9.85 ? 'go' : 'rs';
return {
aOut: aOutB ? 'out' : '', aC1: live(ta >= 0.3), aC2: live(ta >= 0.55), aC3: live(ta >= 0.8),
aR0: live(ta >= 1.2), aR1: live(ta >= 1.42), aR2: live(ta >= 1.64), aR3: live(ta >= 1.86),
aSel: live(ta >= 3), aSelY: ta < 3.6 ? 0 : ta < 4.2 ? 44 : 88,
aBid: live(ta >= 4.6), aWon: live(ta >= 9.2), aSt, aStCls: ta < 4.6 ? 's-rev' : ta < 9.2 ? 's-live' : 's-won',
aPrice: this.flip('price', ps.slice(0, 2) + ',' + ps.slice(2)),
bNum: [roll(Math.floor(T / 10) + carry), roll(T % 10), roll(0)],
tiles: Array.from({ length: 30 }, (_, i) => { const f = Math.min(1, Math.max(0, (T - i) * 1.6)); const e = 1 - Math.pow(1 - f, 3); return { o: e.toFixed(3), s: (0.8 + 0.2 * e).toFixed(3), y: ((1 - e) * 5).toFixed(2) }; }),
cOut: cOutB ? 'out' : '', cGo: go, cStep: this.flip('step', String(Math.max(step, 1))),
cK1: on(step >= 1 && !cOutB), cK2: on(step >= 2 && !cOutB), cK3: on(step >= 3 && !cOutB), cK4: on(step >= 4 && !cOutB)
};
},

globeInit() {
const S = 1.2, rows = this.LAND.split('|'), p = [];
rows.forEach((r, ri) => {
if (!r) return;
const lat = (84 - ri * S) * Math.PI / 180, parts = r.split(':'), n = parseInt(parts[0], 36), a = parts[1].split('.').map((x) => parseInt(x, 36));
for (let k = 0; k < a.length; k += 2) for (let i = a[k]; i < a[k] + a[k + 1]; i++) { const lon = (-180 + (i + 0.5) * 360 / n) * Math.PI / 180; p.push(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)); }
});
const v = (lat, lon) => { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]; };
this.g = {
pts: new Float32Array(p), arcs: [], rip: [], next: 0.4, last: 0, w: 0, h: 0,
us: [[40.7, -74.0], [32.1, -81.1], [29.8, -95.4], [41.9, -87.6], [34.0, -118.2], [39.68, -75.75], [25.8, -80.2], [39.3, -76.6], [33.7, -84.4], [47.6, -122.3]].map((c) => v(c[0], c[1])),
eu: [[52.2, 21.0], [54.4, 18.6], [53.5, 8.6], [51.9, 4.5], [55.7, 21.1], [51.2, 4.4], [50.4, 30.5], [54.7, 25.3], [59.4, 24.7], [50.1, 14.4], [52.5, 13.4], [46.5, 30.7]].map((c) => v(c[0], c[1]))
};
},

globe(now) {
const el = this.gEl; if (!el) return;
if (!this.g) this.globeInit();
const g = this.g, t = now / 1000, dt = Math.min(0.05, g.last ? t - g.last : 0); g.last = t;
const dpr = Math.min(2, window.devicePixelRatio || 1), W = el.clientWidth, H = el.clientHeight;
if (!W || !H) return;
if (W !== g.w || H !== g.h) { g.w = W; g.h = H; el.width = W * dpr; el.height = H * dpr; }
const c = el.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
const pr = this.props, num = (v, d) => { const x = typeof v === 'string' ? parseFloat(v) : v; return typeof x === 'number' && isFinite(x) ? x : d; };
const rgb = (h, d) => { const x = String(h ?? d).replace('#', ''); return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) || 0); };
const acc = rgb(pr.globeColor, '#219AF3'), dc = rgb(pr.dotColor, '#335B79'), gc = rgb(pr.glowColor, '#219AF3');
const A = (a) => 'rgba(' + acc[0] + ',' + acc[1] + ',' + acc[2] + ',' + a.toFixed(3) + ')', G = (a) => 'rgba(' + gc[0] + ',' + gc[1] + ',' + gc[2] + ',' + a.toFixed(3) + ')';
const glow = num(pr.glowStrength, 0.5), glowSize = num(pr.glowSize, 1.3), speed = Math.max(0.2, num(pr.arcSpeed, 1)), arcH = num(pr.arcHeight, 1);
const R = Math.min(H * num(pr.globeSize, 0.46), W * 0.4), cx = W / 2, cy = H * 0.55;
const l0 = (-40 + num(pr.globeSpin, 6) * t + num(pr.globeSway, 9) * Math.sin(t * Math.PI * 2 / 36)) * Math.PI / 180, p0 = num(pr.globeTilt, 26) * Math.PI / 180;
const cl = Math.cos(l0), sl = Math.sin(l0), cp = Math.cos(p0), sp = Math.sin(p0);
const P = (x, y, z, o) => { const x1 = x * cl - z * sl, z1 = x * sl + z * cl; o[0] = cx + x1 * R; o[1] = cy - (y * cp - z1 * sp) * R; o[2] = y * sp + z1 * cp; o[3] = x1 * x1 + (y * cp - z1 * sp) ** 2; return o; };
const o = [0, 0, 0, 0];
// atmosphere + disc
let gr;
if (glow > 0) {
const k0 = 1 / glowSize, k1 = k0 + (1 - k0) * 0.3;
gr = c.createRadialGradient(cx, cy, 0, cx, cy, R * glowSize); gr.addColorStop(0, G(0)); gr.addColorStop(Math.max(0, k0 - 0.06), G(0)); gr.addColorStop(k0, G(0.32 * glow)); gr.addColorStop(k1, G(0.12 * glow)); gr.addColorStop(1, G(0));
c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, R * glowSize, 0, 6.2832); c.fill();
}
const rim = num(pr.rimGlow, 0), line = num(pr.outlineOpacity, 0);
if (rim > 0) { gr = c.createRadialGradient(cx, cy, 0, cx, cy, R); gr.addColorStop(0, G(0)); gr.addColorStop(0.7, G(0)); gr.addColorStop(0.92, G(0.06 * rim)); gr.addColorStop(1, G(0.3 * rim)); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, R, 0, 6.2832); c.fill(); }
if (line > 0) { c.strokeStyle = G(line); c.lineWidth = num(pr.outlineWidth, 1); c.beginPath(); c.arc(cx, cy, R, 0, 6.2832); c.stroke(); }
// land dots
const pts = g.pts, d = Math.max(1.3, R / 190), ds = d * 1.2, rips = g.rip, nr = rips.length;
const buckets = g.bk || (g.bk = Array.from({ length: 101 }, () => []));
for (let b = 0; b < 101; b++) buckets[b].length = 0;
for (let i = 0; i < pts.length; i += 3) {
P(pts[i], pts[i + 1], pts[i + 2], o); if (o[2] < 0.04) continue;
let lit = 0;
for (let q = 0; q < nr; q++) { const r = rips[q], dd = Math.hypot(o[0] - r.x, o[1] - r.y), f = r.r - dd; if (f > -6 && f < 6) lit = Math.max(lit, (1 - Math.abs(f) / 6) * r.f); }
if (lit > 0.05) { c.fillStyle = A(Math.min(1, 0.35 + lit)); c.fillRect(o[0] - d * 0.6, o[1] - d * 0.6, ds + lit, ds + lit); continue; }
const bi = Math.round((0.16 + 0.42 * Math.pow(o[2], 0.7)) * 100);
buckets[bi].push(o[0] - d * 0.6, o[1] - d * 0.6);
}
for (let b = 0; b < 101; b++) {
const bk = buckets[b]; if (!bk.length) continue;
c.fillStyle = 'rgba(' + dc[0] + ',' + dc[1] + ',' + dc[2] + ',' + (b / 100).toFixed(2) + ')';
c.beginPath();
for (let q = 0; q < bk.length; q += 2) c.rect(bk[q], bk[q + 1], ds, ds);
c.fill();
}
// spawn US → EU
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
// waves: N arcs leave together (staggered), the next wave waits until they finish + the pause
if (!g.arcs.length && g.next === Infinity) g.next = t + num(pr.arcPause, 2.5);
P(-0.455, 0.707, 0.542, o); const facing = o[2] > 0.35;
if (!reduce && facing && t > g.next) {
g.next = Infinity;
const n = Math.max(1, Math.round(num(pr.arcsPerWave, 3))), stag = num(pr.arcStagger, 0.25), used = {};
for (let k = 0; k < n; k++) {
const a = g.us[Math.floor(Math.random() * g.us.length)]; let b = g.eu[Math.floor(Math.random() * g.eu.length)];
for (let q = 0; q < 4 && used[g.eu.indexOf(b)]; q++) b = g.eu[Math.floor(Math.random() * g.eu.length)];
used[g.eu.indexOf(b)] = 1;
const w = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
g.arcs.push({ a, b, w, t0: t + k * stag, dur: (1.5 + 1.3 * w / Math.PI) / speed, hold: 0.5 / speed, lift: (0.14 + 0.3 * w / Math.PI) * arcH, hit: false });
}
}
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const slerp = (a, b, w, s, lift, out) => { const sw = Math.sin(w), k1 = Math.sin((1 - s) * w) / sw, k2 = Math.sin(s * w) / sw, h = 1 + lift * Math.sin(Math.PI * s); return P((a[0] * k1 + b[0] * k2) * h, (a[1] * k1 + b[1] * k2) * h, (a[2] * k1 + b[2] * k2) * h, out); };
const vis = (q) => q[2] > 0 || q[3] > 1;
g.arcs = g.arcs.filter((ar) => {
const age = t - ar.t0; if (age < 0) return true;
const head = ease(Math.min(1, age / ar.dur)), tail = ease(Math.max(0, Math.min(1, (age - ar.dur - ar.hold) / (ar.dur * 0.8))));
if (tail >= 1) return false;
if (!ar.hit && head >= 1) { ar.hit = true; P(ar.b[0], ar.b[1], ar.b[2], o); if (o[2] > 0) g.rip.push({ x: o[0], y: o[1], r: 0, f: 1, age: 0 }); }
const N = 70;
for (let j = 0; j <= N; j++) {
const s = tail + (head - tail) * j / N; slerp(ar.a, ar.b, ar.w, s, ar.lift, o); if (!vis(o)) continue;
const near = head < 1 ? Math.max(0, 1 - (head - s) * 6) : 0, fade = tail > 0 ? Math.min(1, (s - tail) * 8) : 1;
c.fillStyle = A((0.55 + 0.45 * near) * fade * (o[2] < 0 ? 0.45 : 1));
c.beginPath(); c.arc(o[0], o[1], 1.15 + near * 0.6, 0, 6.2832); c.fill();
}
if (head < 1) { slerp(ar.a, ar.b, ar.w, head, ar.lift, o); if (vis(o)) { gr = c.createRadialGradient(o[0], o[1], 0, o[0], o[1], 10); gr.addColorStop(0, A(0.45)); gr.addColorStop(1, A(0)); c.fillStyle = gr; c.fillRect(o[0] - 10, o[1] - 10, 20, 20); c.fillStyle = A(1); c.beginPath(); c.arc(o[0], o[1], 2.6, 0, 6.2832); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(o[0], o[1], 1, 0, 6.2832); c.fill(); } }
return true;
});
// ripples
g.rip = g.rip.filter((r) => { r.age += dt; const k = r.age / 1.1; if (k >= 1) return false; r.r = 34 * (1 - Math.pow(1 - k, 3)); r.f = 1 - k; c.strokeStyle = A(0.5 * r.f); c.lineWidth = 1.2; c.beginPath(); c.arc(r.x, r.y, r.r, 0, 6.2832); c.stroke(); return true; });
// city markers
for (const set of [g.us, g.eu]) for (const q of set) { P(q[0], q[1], q[2], o); if (o[2] < 0.08) continue; c.fillStyle = A(0.18); c.beginPath(); c.arc(o[0], o[1], 4.5, 0, 6.2832); c.fill(); c.fillStyle = A(1); c.beginPath(); c.arc(o[0], o[1], 2, 0, 6.2832); c.fill(); }
},

get LAND() { return '|12:b.1.f.2|18:b.3.f.4.k.1|1e:c.1.e.1.g.7.12.1|1k:e.2.i.7|1q:e.1.g.2.j.8.x.1|1x:b.2.g.4.l.9.1b.1.1i.1|23:d.1.f.1.i.1.k.1.p.8.1e.1.1k.5.1u.2|29:s.8.1h.1.1o.5|2f:d.2.h.1.j.2.m.3.u.8.1k.1.1o.1.1r.6.1y.2.21.2|2l:e.1.g.3.l.1.n.4.w.9.1o.1.1s.1.1w.c.2b.2|2r:6.2.h.4.n.1.p.5.z.9.1k.2.1s.1.1w.h.2e.7|2x:5.7.e.2.i.5.p.1.u.2.12.8.1n.3.1y.1.20.r.2s.4|32:0.1.4.g.q.2.t.1.w.3.13.7.1n.8.1w.1.20.5.26.w|38:0.2.5.r.z.3.15.6.1r.8.20.9.2a.y|3e:0.3.4.t.10.2.13.1.17.6.1h.3.1t.8.23.1b|3k:2.1.5.1.7.s.10.5.19.5.1j.4.1w.4.21.3.25.1f|3p:3.1.7.q.10.1.14.1.1c.3.1n.1.1y.4.23.1l|3v:6.s.11.1.13.1.17.2.1e.3.20.4.26.1o|41:6.t.15.3.1h.2.24.3.29.1j.3t.5|46:5.1.7.4.c.2.g.k.17.3.1k.1.25.6.2g.1f.3y.1|4b:9.2.i.j.18.3.1d.1.28.5.2g.1f.42.2|4h:a.2.k.j.1a.7.26.2.2e.2.2i.1h.47.2|4m:9.1.m.k.1a.1.1c.7.28.2.2f.1.2h.1.2l.1i.4b.3|4r:8.1.m.o.1c.9.2a.3.2i.1.2k.1.2o.1i.4f.3|4w:6.1.n.p.1d.b.2b.2.2f.1.2k.1.2m.1p.4c.1.4k.2|51:q.n.1f.b.2e.1.2g.3.2l.1y.4p.1.4x.1|56:r.o.1g.c.2j.2.2n.20.4u.1|5b:s.10.1t.1.2l.1.2o.22.4r.1|5g:u.v.1q.1.1u.3.2p.25.4v.2|5l:v.x.1v.4.2q.28|5p:w.y.1y.1.2t.u.3p.1c.53.1|5u:x.10.2w.i.3g.1.3j.6.3s.1d|5y:x.x.1w.1.2y.8.38.8.3m.5.3t.1f.5b.1|63:y.x.2w.7.38.2.3b.7.3q.4.3x.1e.5f.3|67:z.x.2y.8.3b.2.3f.6.3t.4.41.1b.5i.1|6b:z.x.30.6.3b.1.3f.2.3i.3.3m.1.3o.d.44.1b.5m.1|6f:10.w.32.5.39.1.3d.1.3k.2.3o.f.46.16.5d.1.5g.1.5p.2|6j:11.w.34.5.3n.2.3q.f.49.15.5j.2.5t.1|6n:12.u.36.4.3l.1.3q.1.3u.f.4b.1a.5o.1.5v.2|6r:13.v.3e.7.42.1l.5r.2.5x.3|6u:15.u.3b.b.41.1.44.1k.5t.2.5x.3.61.1|6y:17.r.3c.c.46.1n.5z.1.61.1|71:18.q.3c.h.3x.2.47.1p.62.1|75:19.1.1c.m.3d.k.3z.5.46.1.49.1q|78:1a.1.1d.g.1w.3.3f.16.4m.1g|7b:1c.1.1e.c.1z.2.3a.1.3g.v.4c.b.4p.1f|7e:1c.2.1f.a.20.2.3f.z.4f.a.4s.1e|7h:1e.1.1h.9.21.2.3g.10.4i.a.4x.1b|7j:1f.1.1i.8.22.1.3g.12.4j.b.4x.1.51.2.56.13|7m:1k.7.3h.13.4m.a.4x.3.58.13.6d.1|7p:1l.6.22.3.3i.14.4o.g.5d.y.6f.1|7r:1m.6.23.1.26.2.3i.16.4q.g.5d.2.5g.b.5v.c.68.2|7t:1m.7.1y.2.28.2.3k.16.4s.e.5h.b.5x.b.6a.1|7v:1n.7.1y.3.2c.3.3l.16.4u.d.5j.9.5z.a.6b.1|7x:1p.c.29.1.2h.1.3m.17.4v.c.5k.9.61.a.6m.1|7z:1s.9.3m.19.4y.8.5m.7.63.a.6n.2|81:1y.7.3n.19.4z.7.5o.5.67.9.6p.1|83:1z.7.3o.1b.50.5.5q.4.69.9.6r.1|84:22.4.3o.1f.5r.4.6a.1.6c.7|85:24.2.2g.2.3p.1d.5s.3.6b.1.6e.5.6w.1|87:25.2.2f.5.2p.1.3r.1c.56.3.5u.3.6c.1.6g.4.6v.2|88:26.2.2e.3.2i.8.3t.1h.5v.2.6d.1.6i.2.6t.1.6x.1|89:28.2.2c.f.3u.1g.5w.1.5y.2.6e.1.6y.3|8a:2d.g.3v.1f.5z.2.6f.1.70.2|8a:2d.h.3x.9.49.11.5z.1.6g.2.6t.1.70.1.81.1|8b:2d.l.3y.2.4a.z.6d.2.6h.2.6t.3|8b:2d.m.4e.v.6e.2.6h.2.6s.3|8c:2d.n.4e.u.6f.3.6j.2.6r.5|8c:2c.o.4e.t.6g.3.6p.8.74.1|8c:2b.o.4e.s.6h.3.6p.7.74.1|8c:2b.q.32.2.4e.r.6g.1.6i.3.6q.5.6x.1.6z.2.77.3.7b.1|8c:2c.t.4e.q.6i.5.6q.5.6x.3.7c.3|8b:2b.y.4f.o.6i.3.6t.1.6x.2.72.1.79.8|8b:2a.11.4f.n.6j.2.7b.8.7n.2|8a:2a.12.4g.m.78.1.7b.8.7k.2.7p.1|8a:2b.11.4g.m.6l.5.7c.7|89:2b.11.4g.l.6p.4.6u.1.6y.1.7c.2.7h.2|88:2c.z.4f.m.6u.1.6y.1.7h.2.7r.1|87:2c.x.4f.m.7s.1|85:2c.w.4e.l.72.2.7a.1|84:2c.u.4c.n.56.1.70.4.79.1|83:2c.u.4b.n.54.2.6v.2.6y.5.78.2|81:2c.t.4a.n.52.2.6s.a.76.3.7r.1|7z:2e.q.49.m.4z.4.6p.d.74.4|7x:2e.p.48.k.4x.5.6n.j.7v.1|7v:2e.o.47.j.4w.4.6l.k|7t:2e.n.47.h.4v.3.55.1.6h.o|7r:2d.n.46.h.4t.4.6d.q|7p:2c.m.46.g.4s.3.6a.t|7m:2b.j.44.g.4q.3.67.t|7j:2a.h.43.e.4p.1.65.t|7h:2a.g.42.d.64.t|7e:29.g.40.d.61.t|7b:27.h.40.b.5z.t|78:26.g.3y.a.5x.s|75:25.f.3x.9.5v.r|71:24.e.3v.8.5s.7.65.d|6y:23.d.3u.6.5p.6.63.1.65.9|6u:22.9.2c.2.5m.2.62.8|6r:20.b.60.7|6n:1z.b.5w.7|6j:1y.a.5v.3.6g.2|6f:1w.8.6b.2|6b:1v.5.21.1.68.1|67:1u.5.5l.2.62.1|63:1s.6.5i.1.5x.2|5y:1r.5.5r.2|5u:1p.5.5m.3|5p:1n.5|5l:1n.5|5g:1m.3.3r.1|5b:1k.3|56:1j.2.1q.1|51:1i.2|4w:1g.3.1x.1|4r:1g.2||'; }
  };

  var scene = new Scene(cfg.props);

  /* Demo cards: apply the timeline to the bound elements */
  var bound = [];
  cfg.bindings.forEach(function (b) {
    var el = doc.querySelector('[data-b="' + b.k + '"]');
    if (el) bound.push({ el: el, attr: b.attr, tpl: b.tpl, extra: b.extra, last: null });
  });

  function lookup(v, path) {
    var parts = path.split('.');
    for (var i = 0; i < parts.length && v != null; i++) v = v[parts[i]];
    return v == null ? '' : String(v);
  }

  function applyView(v) {
    for (var i = 0; i < bound.length; i++) {
      var b = bound[i];
      var val = b.tpl.replace(/\{\{([^}]+)\}\}/g, function (m, p) { return lookup(v, p); });
      if (val === b.last) continue;
      b.last = val;
      if (b.attr === 'class') b.el.setAttribute('class', b.extra ? val + ' ' + b.extra : val);
      else if (b.attr === 'style') b.el.style.cssText = val;
      else if (b.attr === 'text') b.el.textContent = val;
      else b.el.setAttribute(b.attr, val);
    }
  }

  var cardsSection = doc.getElementById('services');
  var cardsVisible = false;
  var globeCanvas = doc.querySelector('[data-ref="globe"]');
  var hero = globeCanvas ? globeCanvas.parentElement : null;
  var heroVisible = false;
  var globeReady = false;
  var t0 = performance.now();
  var raf = 0;

  scene.gEl = globeCanvas;

  function frame(ts) {
    raf = 0;
    if (cardsVisible && !reduceMotion.matches) applyView(scene.view(ts - t0));
    if (globeReady && heroVisible && globeCanvas) scene.globe(ts);
    schedule();
  }

  function schedule() {
    if (raf || doc.hidden) return;
    var cardsActive = cardsVisible && !reduceMotion.matches;
    var globeActive = globeReady && heroVisible && globeCanvas && !reduceMotion.matches;
    if (cardsActive || globeActive) raf = requestAnimationFrame(frame);
  }

  if ('IntersectionObserver' in window) {
    if (cardsSection) {
      new IntersectionObserver(function (entries) {
        cardsVisible = entries[0].isIntersecting;
        schedule();
      }, { rootMargin: '100px 0px' }).observe(cardsSection);
    }
    if (hero) {
      new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
        schedule();
      }).observe(hero);
    }
  } else {
    cardsVisible = true;
    heroVisible = true;
  }

  doc.addEventListener('visibilitychange', schedule);

  // Start the globe once the page has loaded, so it never competes with first paint.
  function startGlobe() {
    var go = function () { globeReady = true; schedule(); };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1200 }); else setTimeout(go, 200);
  }
  if (doc.readyState === 'complete') startGlobe(); else window.addEventListener('load', startGlobe);

  // Reduced motion: draw one still frame of the globe and keep the cards in their final state.
  if (globeCanvas && reduceMotion.matches) {
    window.addEventListener('load', function () { requestAnimationFrame(function (ts) { scene.globe(ts); }); });
    window.addEventListener('resize', function () { requestAnimationFrame(function (ts) { scene.globe(ts); }); });
  }

  schedule();
})();
