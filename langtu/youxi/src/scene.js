/* ---------- 天空、山、雪地这些大背景 ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
function sky(w, h, cols, n = 18) { // 抖动渐变
  const c = mk(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = new Uint32Array(im.data.buffer), hx = cols.map(hex), L = [];
  for (let i = 0; i <= n; i++) { const t = i / n * (hx.length - 1), a = Math.min(hx.length - 2, Math.floor(t)); L.push(mix(hx[a], hx[a + 1], t - a)); }
  for (let y = 0; y < h; y++) { const t = y / h * n, a = Math.floor(t), f = t - a; for (let x = 0; x < w; x++) d[y * w + x] = L[Math.min(n, a + (f > (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16 ? 1 : 0))]; }
  g.putImageData(im, 0, 0); return c;
}
const TOD = [ // 傍晚、夜里、清晨
  { sky: ['#7d8fd8', '#b3a3e2', '#f2b7d2', '#ffdcc6'], m: ['#aa9fd8', '#9689c8', '#f7e9fb'], f: ['#8f8ac6', '#7477b4'], tint: 'rgba(255,170,190,.13)', cloud: '#ffe6ee', dark: .35 },
  { sky: ['#272c62', '#45468f', '#7a69b4', '#c996c4'], m: ['#5a5dab', '#4a4d96', '#a6adea'], f: ['#434a8e', '#373d7d'], tint: 'rgba(58,56,142,.42)', cloud: '#7f7cc0', dark: 1 },
  { sky: ['#74bfe9', '#b3dcf2', '#fdebcd', '#ffd2c2'], m: ['#a8c4ea', '#92aede', '#ffffff'], f: ['#8db7d6', '#6f9fc4'], tint: 'rgba(255,236,200,.10)', cloud: '#ffffff', dark: 0 }
];
function mountains(T, w, h) {
  const s = new Spr(w, h, 0, h - 1), r = rng(11), [a, b, c] = T.m.map(hex);
  for (let i = 0; i < 9; i++) { const x = i * w / 9 + r() * 20, H = 44 + r() * (h - 56), hw = H * .95; for (const o of [-w, 0, w]) {
    s.poly([[x + o - hw, 2], [x + o - hw * .3, -H * .68], [x + o, -H], [x + o + hw * .42, -H * .6], [x + o + hw, 2]], a); s.poly([[x + o, -H], [x + o + hw * .42, -H * .6], [x + o + hw, 2], [x + o + hw * .12, 2], [x + o - hw * .06, -H * .5]], b, [a]);
    s.poly([[x + o, -H - 1], [x + o - hw * .3, -H * .68], [x + o - hw * .2, -H * .6], [x + o - hw * .1, -H * .7], [x + o + hw * .04, -H * .56], [x + o + hw * .16, -H * .7], [x + o + hw * .3, -H * .6], [x + o + hw * .34, -H * .68]], c, [a, b]); } }
  return s.toCanvas();
}
function forest(T, w, h, k) {
  const s = new Spr(w, h, 0, h - 1), r = rng(23 + k), c = hex(T.f[k]), l = mix(c, 0xffffffff, .35);
  for (let i = 0; i < w / 11; i++) { const x = i * 11 + r() * 6, H = 18 + r() * (h - 24); for (const o of [-w, 0, w]) for (let j = 0; j < 3; j++) { const y = 2 - j * H * .27, hw = H * .26 * (1 - j * .24); s.poly([[x + o, y - H * .46], [x + o - hw, y], [x + o + hw, y]], c); s.limb([[x + o, y - H * .44], [x + o - hw * .6, y - H * .12]], 2, 1, l, [c]); } }
  s.rect(0, -4, w, 6, c); return s.toCanvas();
}
function snowGround(w, h) {
  const c = sky(w, h, ['#ffffff', '#f3f7ff', '#e2ebfd', '#cfdcf6'], 9), g = c.getContext('2d'), r = rng(5); g.fillStyle = '#c9d8f4'; g.fillRect(0, 0, w, 1);
  for (let i = 0; i < w * h / 260; i++) { const x = r() * w | 0, y = 4 + r() * (h - 6) | 0, l = 3 + r() * 9 | 0; g.fillStyle = r() > .5 ? '#d5e1f8' : '#ffffff'; g.fillRect(x, y, l, 1); g.fillRect(x + 2, y + (r() > .5 ? 1 : -1), Math.max(1, l - 4), 1); }
  return c;
}
function cloud(w, col) { const s = new Spr(w + 6, 26, (w + 6) >> 1, 20), a = hex(col), b = mix(a, 0xffe8b4c8, .18); s.ell(0, -4, w * .46, 4.6, a); s.ell(-w * .18, -8, w * .2, 6, a); s.ell(w * .14, -9, w * .22, 7, a); s.ell(0, -1, w * .4, 2, b, [a]); return s.toCanvas(); }
const GLOW = new Map();
function glow(r, col) { const k = r + col; let c = GLOW.get(k); if (!c) { c = mk(r * 2, r * 2); const g = c.getContext('2d'); g.fillStyle = col; for (const [f, a] of [[1, .10], [.72, .12], [.45, .16], [.24, .2]]) { g.globalAlpha = a; const R = r * f; for (let y = -R; y < R; y++) { const x = Math.floor(Math.sqrt(R * R - y * y)); g.fillRect(r - x, Math.round(r + y), x * 2, 1); } } GLOW.set(k, c); } return c; }
const lite = (g, x, y, r, col, a = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(glow(r, col), Math.round(x - r), Math.round(y - r)); g.restore(); };
const tile = (g, c, off, y) => { const w = c.width; let x = -(((off % w) + w) % w); for (; x < g.canvas.width; x += w) g.drawImage(c, Math.round(x), y); };

/* 雪景：主页和追追共用 */
class Snow {
  constructor(W, H, gy) {
    this.W = W; this.H = H; this.gy = gy; const mh = Math.min(130, Math.round(gy * .58));
    this.t = TOD.map(T => ({ sky: sky(W, gy + 10, T.sky), m: mountains(T, 640, mh), f0: forest(T, 512, 58, 0), f1: forest(T, 512, 46, 1), c: [cloud(46, T.cloud), cloud(74, T.cloud)] }));
    this.gr = snowGround(512, H - gy + 4); this.bf = mk(W, H); const r = rng(77);
    this.stars = Array.from({ length: Math.round(W * gy / 700) }, () => [r() * W | 0, r() * gy * .72 | 0, r()]);
    this.fl = Array.from({ length: Math.min(110, Math.round(W * H / 1500)) }, () => ({ x: r() * W, y: r() * H, z: .4 + r() * .9, s: r() * 9 }));
  }
  mixAt(m) { const q = (m / 240) % 3, a = Math.floor(q), f = Math.max(0, (q - a - .7) / .3); return [a, (a + 1) % 3, f]; }
  ice(x) { const c = Math.floor(x / 1500); return c % 2 === 1 && x - c * 1500 > 500 && x - c * 1500 < 1000; }
  cells(cam, par, cw, seed, fn) { const o = cam * par; for (let i = Math.floor((o - 150) / cw); i <= (o + this.W + 150) / cw; i++) fn(i, rng(i * 7919 + seed), i * cw - o); }
  back(g, cam, m, t) {
    const [a, b, f] = this.mixAt(m), gy = this.gy, T = this.t, both = fn => { fn(T[a], TOD[a]); if (f) { g.globalAlpha = f; fn(T[b], TOD[b]); g.globalAlpha = 1; } };
    const dark = this.dark = TOD[a].dark * (1 - f) + TOD[b].dark * f; both(q => g.drawImage(q.sky, 0, 0));
    if (dark > .25) { for (const [x, y, z] of this.stars) { const w = Math.sin(t * 2 + z * 40); if (w > -.6) { g.globalAlpha = (dark - .2) * (.5 + z * .5); g.fillStyle = z > .8 ? '#ffe9b0' : '#fff'; g.fillRect(x, y, 1, 1); if (z > .93 && w > .3) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } } g.globalAlpha = 1; }
    this.aur = Math.max(0, dark - .55) / .45; if (this.aur) this.aurora(g, t, this.aur);
    const mx = Math.round(this.W * .76 - m * .02 % 40), my = Math.round(gy * .24), sun = 1 - Math.min(1, dark * 2.4);
    lite(g, mx, my, 34, sun > .5 ? '#ffd9a0' : '#c9ccff', .6); g.fillStyle = sun > .5 ? '#fff3cf' : '#fff8e2'; for (let y = -11; y <= 11; y++) { const x = Math.round(Math.sqrt(125 - y * y)); g.fillRect(mx - x, my + y, x * 2, 1); } if (sun <= .5) { g.fillStyle = '#efe0c8'; g.fillRect(mx - 5, my - 3, 4, 3); g.fillRect(mx + 2, my + 3, 5, 3); g.fillRect(mx + 3, my - 6, 2, 2); }
    both(q => { for (let i = 0; i < 4; i++) { const c = q.c[i % 2], w = this.W + 120; g.drawImage(c, Math.round((((i * w / 4 + 30 - cam * .04 - t * 2.2) % w) + w) % w - 80), Math.round(gy * (.12 + i * .1))); } });
    both(q => tile(g, q.m, cam * .08, gy - q.m.height - 8)); both(q => tile(g, q.f0, cam * .16, gy - 64)); both(q => tile(g, q.f1, cam * .26 + 60, gy - 48));
  }
  aurora(g, t, a) { g.save(); g.globalCompositeOperation = 'lighter'; const h = this.gy; for (let x = 0; x < this.W; x += 3) { const y = h * .2 + Math.sin(x * .018 + t * .22) * h * .09 + Math.sin(x * .047 - t * .34) * h * .04, L = h * (.2 + .07 * Math.sin(x * .09 + t * .8)); for (const [o, l, c, al] of [[0, L * .35, '#7dffc8', .34], [-L * .4, L * .45, '#5fd6e6', .2], [-L * .85, L * .5, '#c68cff', .14]]) { g.globalAlpha = a * al * (.7 + .3 * Math.sin(x * .13 + t)); g.fillStyle = c; g.fillRect(x, Math.round(y + o), 3, Math.round(l)); } } g.restore(); }
  mid(cam, m, t, opt = {}) { // 树、房子、雪地，画进缓冲后整体染色
    const b = this.bf.getContext('2d'), gy = this.gy, W = this.W, H = this.H, L = this.lights = []; b.clearRect(0, 0, W, H);
    b.fillStyle = '#e3ebfc'; for (let x = 0; x < W; x += 2) { const y = gy - 11 - Math.round(4 * Math.sin((x + cam * .42) * .021) + 3 * Math.sin((x + cam * .42) * .053)); b.fillRect(x, y, 2, gy - y + 4); } b.fillStyle = '#fff'; for (let x = 0; x < W; x += 2) b.fillRect(x, gy - 11 - Math.round(4 * Math.sin((x + cam * .42) * .021) + 3 * Math.sin((x + cam * .42) * .053)), 2, 2);
    this.cells(cam, .42, 44, 3, (i, r, x) => { const q = r(); if (q < .8) put(b, spr('pine', { h: 38 + (r() * 4 | 0) * 8, v: r() * 3 | 0 }), x + r() * 22, gy - 9 + r() * 3); });
    b.fillStyle = '#f2f6ff'; for (let x = 0; x < W; x += 2) { const y = gy - 3 - Math.round(2 * Math.sin((x + cam * .78) * .034)); b.fillRect(x, y, 2, gy - y + 4); }
    if (!opt.home) this.cells(cam, .78, 104, 9, (i, r, x) => this.thing(b, i, r, x + r() * 30, t, L, opt));
    tile(b, this.gr, cam, gy);
    if (!opt.home) { let s = -1; for (let x = 0; x <= W + 4; x += 4) { const on = this.ice(x + cam) && x <= W; if (on && s < 0) s = x; if (!on && s >= 0) { this.drawIce(b, s, x, cam); s = -1; } } }
    const deep = H - gy; for (const [par, cw, sd, y0] of deep > 150 ? [[1.1, 74, 31, 52], [1.24, 88, 67, 104]] : deep > 100 ? [[1.16, 84, 31, 58]] : []) this.cells(cam, par, cw, sd, (i, r, x) => { const y = gy + y0 + r() * 34, q = r(); if (q < .4) put(b, spr('pine', { h: 38 + (r() * 3 | 0) * 8, v: r() * 3 | 0 }), x, y); else if (q < .46) put(b, spr('stump'), x, y); else if (q < .54) put(b, spr('sled'), x, y); else if (q < .62) put(b, spr('snowman', { w: r() > .5 ? 1 : 0 }), x, y); else if (q < .7) put(b, spr('sign'), x, y); else if (q < .78) put(b, spr('logs'), x, y); else if (q < .86) { b.fillStyle = '#a3b5dd'; for (let k = 0; k < 5; k++) { b.fillRect(Math.round(x + k * 11), Math.round(y - 6 + (k & 1) * 5), 4, 3); b.fillRect(Math.round(x + k * 11 + 1), Math.round(y - 8 + (k & 1) * 5), 2, 1); } } });
    if (opt.after) opt.after(b, L);
    const [A, B, f] = this.mixAt(m); b.save(); b.globalCompositeOperation = 'source-atop'; b.globalAlpha = 1 - f; b.fillStyle = TOD[A].tint; b.fillRect(0, 0, W, H); if (f) { b.globalAlpha = f; b.fillStyle = TOD[B].tint; b.fillRect(0, 0, W, H); } b.restore();
  }
  drawIce(b, x0, x1, cam) { const y = this.gy; b.fillStyle = '#9fd3ee'; b.fillRect(x0, y, x1 - x0, 17); b.fillStyle = '#c4ebfa'; b.fillRect(x0, y, x1 - x0, 9); b.fillStyle = '#eefbff'; b.fillRect(x0, y, x1 - x0, 2); for (let x = x0; x < x1; x++) { const w = Math.round(x + cam); if (w % 37 < 9) { b.fillStyle = '#e4f8ff'; b.fillRect(x, y + 4 + (w % 37 >> 1), 1, 3); } if (w % 61 < 3) { b.fillStyle = '#7dbfe2'; b.fillRect(x, y + 11, 1, 1); } } b.fillStyle = '#fff'; for (let x = x0 - 3; x < x1 + 3; x += 5) b.fillRect(x, y + 15 + ((Math.round(x + cam) / 5 | 0) % 2), 5, 4); }
  thing(b, i, r, x, t, L, o) {
    const gy = this.gy - 2, q = r(), px = o.px ?? 150, see = n => { if (Math.abs(x - px) < 60 && o.find) o.find(n); };
    if (i % 9 === 4) { put(b, spr('cabin'), x, gy); L.push([x - 27, gy - 28, 20, '#ffb85c'], [x + 28, gy - 28, 20, '#ffb85c'], [x, gy - 64, 12, '#ffb85c']); for (let k = 0; k < 4; k++) { const u = (t * .35 + k / 4) % 1; b.globalAlpha = .7 * (1 - u); b.fillStyle = '#fff'; const z = 2 + u * 5 | 0; b.fillRect(x + 28 + Math.sin(u * 5 + k) * 4 | 0, gy - 104 - u * 34 | 0, z, z); b.globalAlpha = 1; } return; }
    if (i % 9 === 5) { put(b, spr('snowman', { w: 1 }), x, gy); see('snowman'); return; }
    if (q < .36) { const h = 84 + (r() * 3 | 0) * 12, lit = r() < .3 ? 1 : 0; put(b, spr('pine', lit ? { h, v: 1, lit } : { h, v: r() * 3 | 0 }), x, gy); if (lit) L.push([x, gy - h * .45, 34, '#ff9a6a']); if (r() < .34) { const d = x > px + 14 ? -1 : x < px - 14 ? 1 : 0; put(b, spr('owl', { d, f: Math.sin(t * 1.3 + i) > .96 ? 1 : 0 }), x + 17, gy - h * .36); see('owl'); } }
    else if (q < .48) { put(b, spr('lamp'), x, gy); L.push([x, gy - 55, 30, '#ffc46a']); }
    else if (q < .58) { const near = x < px + 34; put(b, spr('deer', { f: near ? 1 : 0 }), near ? x + (px + 34 - x) * .25 : x, gy - (near ? Math.abs(Math.sin(t * 9)) * 6 : 0), near ? false : true); see('deer'); }
    else if (q < .68) { put(b, spr('camp', { f: t * 6 & 1 }), x, gy); L.push([x, gy - 10, 34, '#ff9a4d']); }
    else if (q < .76) put(b, spr('sign'), x, gy); else if (q < .84) put(b, spr('sled'), x, gy);
    else { put(b, spr('fence'), x, gy); const fly = x < px + 30; for (let k = 0; k < 4; k++) { const u = Math.max(0, px + 30 - x) * .02; fly ? put(b, spr('tit', { fly: 1, f: (t * 12 + k) & 1 }), x - 14 + k * 9 + u * (k - 1) * 16, gy - 22 - u * (30 + k * 9)) : put(b, spr('tit'), x - 14 + k * 9, gy - 22, k & 1); } see('tit'); }
  }
  front(g, cam, t, dt, still) {
    if (this.H - this.gy > 40) this.cells(cam, 1.4, 150, 51, (i, r, x) => { const y = this.H + 4, q = r(); if (q < .4) put(g, spr('pine', { h: 52, v: i & 1 }), x, y + 14); else if (q < .7) { for (let k = 0; k < 3; k++) put(g, spr('pine', { h: 38, v: k }), x + k * 14 - 14, y + 12 + (k & 1) * 5); } });
    g.fillStyle = '#fff'; for (const f of this.fl) { if (!still) { f.y += dt * 26 * f.z; f.x -= dt * (8 + (this.v || 0) * f.z * .8) - Math.sin(t + f.s) * dt * 9; } if (f.y > this.H) f.y = -3; if (f.x < -3) f.x += this.W + 6; const z = f.z > 1 ? 2 : 1; g.globalAlpha = .45 + f.z * .4; g.fillRect(f.x | 0, f.y | 0, z, z); } g.globalAlpha = 1;
  }
  lightsOn(g) { for (const [x, y, r, c] of this.lights) if (this.dark > .1) lite(g, x, y, r, c, .25 + this.dark * .6); }
}

/* 菜园：接胡萝卜用 */
class Farm {
  constructor(W, H) {
    this.W = W; this.H = H; const gy = this.gy = H - Math.max(38, Math.round(H * .15)), by = this.by = Math.round(Math.max(94, H * .28)), cx = this.cx = W >> 1, hw = this.hw = Math.round(Math.min(W * .44, 128));
    this.day = sky(W, H, ['#7cc8ee', '#aee0f0', '#e6f3d8', '#fff0cb']); this.eve = sky(W, H, ['#6b6fc0', '#c08fcf', '#f79fa6', '#ffd49a']); this.cl = [cloud(52, '#ffffff'), cloud(84, '#ffffff')]; const r = rng(9), c = this.bg = mk(W, H), g = c.getContext('2d');
    const hill = (y, a, f, ph, c1, c2) => { for (let x = 0; x < W; x++) { const h = Math.round(y - a * Math.sin(x * f + ph)); g.fillStyle = c1; g.fillRect(x, h, 1, H - h); g.fillStyle = c2; g.fillRect(x, h, 1, 2); } };
    hill(gy - 44, 12, .017, 1, '#b5dca6', '#d2ebba'); this.mill = [Math.round(cx - hw - Math.max(34, (cx - hw) * .55)), gy - 40]; for (let i = 0; i < W / 26; i++) put(g, spr('bush', { v: 3 + (i % 3) }), i * 26 + r() * 10, gy - 30 + r() * 4); hill(gy - 22, 6, .026, 3, '#94cf86', '#b6e29c'); for (let i = 0; i < W / 12; i++) { g.fillStyle = ['#ffffff', '#ffd257', '#ff9fc0'][i % 3]; g.fillRect(r() * W | 0, gy - 16 + r() * 14 | 0, 2, 2); }
    // 房子正面
    const x0 = cx - hw, w = hw * 2, top = by - 74, rect = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
    rect(x0, top, w, gy - top, '#f3cfa4'); for (let y = top + 6; y < gy; y += 8) { rect(x0, y, w, 1, '#d9a87c'); rect(x0, y + 1, w, 1, '#fbe0ba'); for (let k = 0; k < 5; k++) rect(x0 + ((k * 53 + y * 7) % w), y + 1, 1, 7, '#e2b487'); } rect(x0, top, 6, gy - top, '#b9775a'); rect(x0 + w - 6, top, 6, gy - top, '#b9775a'); rect(x0 + 4, top, 1, gy - top, '#96594c');
    // 屋檐
    for (let i = 0; i < 16; i++) { const e = 10 + (15 - i); rect(x0 - e, top - 16 + i, w + e * 2, 1, i % 5 === 4 ? '#b9525a' : i > 12 ? '#c9606a' : '#ea7f73'); } for (let x = x0 - 12; x < x0 + w + 12; x += 9) { rect(x, top - 14, 1, 13, '#c9606a'); rect(x, top, 7, 3, '#b9525a'); }
    const win = (x, y, a, b) => { rect(x - 3, y - 3, a + 6, b + 6, '#96594c'); rect(x - 2, y - 2, a + 4, b + 4, '#fff3dc'); rect(x, y, a, b, '#9fd6ee'); g.fillStyle = '#d3f0fb'; for (let i = 0; i < b * .7; i++) g.fillRect(x, y + i, Math.max(0, Math.round(a * .5 - i * .7)), 1); rect(x + (a >> 1) - 1, y, 2, b, '#fff3dc'); rect(x, y + (b >> 1) - 1, a, 2, '#fff3dc'); this.wins.push([x + a / 2, y + b / 2, a, b]); }; this.wins = [];
    const box = (x, y, a) => { rect(x, y, a, 6, '#a8644e'); rect(x, y, a, 1, '#d29a72'); for (let i = 0; i < a / 4; i++) { rect(x + i * 4, y - 3 - (i % 2), 4, 4, i % 2 ? '#8ed07a' : '#62b066'); rect(x + 1 + i * 4, y - 5 - (i % 3), 3, 3, ['#ff6f7d', '#ffd257', '#ff9fc0'][i % 3]); } };
    // 二楼门窗
    win(cx - hw + 20, by - 50, 24, 26); win(cx + hw - 44, by - 50, 24, 26); rect(cx - 13, by - 56, 26, 56, '#96594c'); rect(cx - 11, by - 54, 22, 54, '#7ea6cf'); rect(cx - 8, by - 50, 16, 18, '#d3f0fb'); rect(cx - 1, by - 50, 1, 18, '#7ea6cf'); rect(cx + 6, by - 24, 2, 2, '#ffd257');
    // 一楼
    const ly = Math.round((by + gy) / 2) - 8; if (gy - by > 90) { win(x0 + 18, ly - 10, 34, 26); box(x0 + 14, ly + 20, 42); win(x0 + w - 52, ly - 10, 34, 26); this.cat = [x0 + w - 35, ly + 18]; rect(x0 + w - 56, ly + 18, 42, 4, '#a8644e'); }
    const room = gy - by; if (room > 200) { // 墙高的时候多挂点东西
      const my = by + 44, hang = (x, y, n, a, b) => { rect(x, y, 1, 6, '#8f6450'); for (let i = 0; i < n; i++) { rect(x - 3 + (i % 2), y + 5 + i * 5, 6, 5, i % 2 ? a : b); rect(x - 3 + (i % 2), y + 5 + i * 5, 2, 1, '#fff3b0'); } };
      win(cx - 13, my, 26, 26); box(cx - 18, my + 31, 36); for (const x of [cx - 24, cx + 18]) { rect(x, my - 3, 7, 32, '#7ea6cf'); for (let y = my; y < my + 27; y += 4) rect(x + 1, y, 5, 1, '#6388b4'); }
      hang(cx - hw + 26, by + 20, 6, '#ffd257', '#f2b84a'); hang(cx - hw + 38, by + 20, 4, '#f2524a', '#c4343f'); hang(cx + hw - 40, by + 20, 5, '#f3d9b8', '#fff6ea'); hang(cx + hw - 27, by + 20, 6, '#ffd257', '#f2b84a');
      if (room > 260) { const y = ly + 52; rect(cx - hw + 20, y, 30, 3, '#a8644e'); rect(cx - hw + 23, y - 8, 7, 8, '#e2806a'); rect(cx - hw + 25, y - 13, 3, 5, '#62b066'); rect(cx - hw + 36, y - 6, 9, 6, '#7ea6cf'); rect(cx - hw + 39, y - 12, 3, 6, '#8ed07a'); rect(cx + hw - 44, y - 16, 24, 18, '#a8644e'); rect(cx + hw - 42, y - 14, 20, 14, '#fff0cb'); g.drawImage(spr('heart'), cx + hw - 39, y - 14); }
      for (const x of [cx - 25, cx + 22]) { rect(x - 1, gy - 50, 6, 11, '#4b4159'); rect(x, gy - 48, 4, 7, '#ffd257'); rect(x + 1, gy - 47, 2, 4, '#fff6cf'); rect(x + 1, gy - 52, 2, 2, '#4b4159'); }
    }
    rect(cx - 15, gy - 50, 30, 50, '#96594c'); rect(cx - 13, gy - 48, 26, 48, '#e2806a'); for (let i = 0; i < 3; i++) rect(cx - 13 + i * 9, gy - 48, 1, 48, '#b9525a'); g.drawImage(spr('heart', { c: '#fff0cb' }), cx - 7, gy - 38); rect(cx + 7, gy - 24, 2, 3, '#ffd257'); rect(cx - 18, gy - 2, 36, 3, '#d9c7b0');
    // 爬藤
    for (const sx of [x0 + 3, x0 + w - 4]) for (let y = gy; y > top + 12; y -= 5) { const x = sx + Math.round(Math.sin(y * .12) * 4); rect(x - 2, y, 5, 4, r() > .5 ? '#62b066' : '#8ed07a'); if (r() < .3) rect(x + 3, y - 1, 3, 3, r() > .5 ? '#ff9fc0' : '#ffffff'); }
    // 草地和垄
    hill(gy, 0, 1, 0, '#8fd07c', '#c3ea97'); for (let i = 0; i < W * (H - gy) / 60; i++) { const x = r() * W | 0, y = gy + 3 + r() * (H - gy) | 0; rect(x, y, 1, 3, r() > .5 ? '#6dba68' : '#b4e294'); }
    const bx = this.bx = cx - hw - 4, bw = this.bw = w + 8, sy = gy + 9; rect(bx, sy, bw, 15, '#a8735c'); rect(bx, sy, bw, 2, '#c6937a'); rect(bx, sy + 13, bw, 2, '#86564a'); for (let x = bx + 3; x < bx + bw - 6; x += 7) { rect(x, sy + 5 + (x % 3), 4, 1, '#86564a'); rect(x + 3, sy + 9, 3, 1, '#c6937a'); }
    if (H - sy > 40) for (let y = sy + 30; y < H; y += 26) { rect(0, y, W, 11, '#a8735c'); rect(0, y, W, 2, '#c6937a'); rect(0, y + 9, W, 2, '#86564a'); for (let x = 6 + (y % 9); x < W; x += 15) put(g, spr('sprout', { c: x % 2 }), x, y + 4); }
    this.side = []; const L = bx, R = W - bx - bw; const add = (k, o, x, y) => this.side.push([k, o, x, y]);
    if (L > 44) { put(g, spr('hay'), L - 30, gy + 5); put(g, spr('pump', { face: 1 }), L - 62, gy + 8); put(g, spr('pump', { k: .7 }), L - 44, gy + 14); if (L > 120) { put(g, spr('hay'), L - 100, gy + 4); put(g, spr('bush', { v: 4 }), L - 140, gy + 6); } }
    if (R > 44) { put(g, spr('can'), bx + bw + 22, gy + 9); if (R > 90) put(g, spr('scare'), bx + bw + 74, gy + 5); if (R > 160) { put(g, spr('bush', { v: 5 }), bx + bw + 130, gy + 6); put(g, spr('pump', { k: .8 }), bx + bw + 104, gy + 10); } }
    this.suns = []; for (const x of [bx - 8, bx + bw + 4, bx - 86, bx + bw + 46, bx + bw + 112, bx - 118]) if (x > 6 && x < W - 6) this.suns.push([x, gy + 4, 40 + (Math.abs(x) % 3) * 6]);
    if (W < 300) { put(g, spr('pump', { face: 1, k: .9 }), 14, H - 12); put(g, spr('can'), W - 20, H - 10); }
  }
  back(g, p, t) {
    g.drawImage(this.day, 0, 0); const e = Math.max(0, (p - .35) / .5); if (e) { g.globalAlpha = Math.min(1, e); g.drawImage(this.eve, 0, 0); g.globalAlpha = 1; }
    for (let i = 0; i < 4; i++) { const c = this.cl[i & 1], w = this.W + 140; g.globalAlpha = .9 - e * .3; g.drawImage(c, Math.round((i * w / 4 + t * (3 + i)) % w - 100), Math.round(this.H * (.03 + .07 * i))); } g.globalAlpha = 1;
    if (this.mill[0] > 24) put(g, spr('mill', { f: Math.floor(t * 8) % 6 }), this.mill[0], this.mill[1]); g.drawImage(this.bg, 0, 0);
    for (const [x, y, h] of this.suns) put(g, spr('sun', { h, d: Math.round(Math.sin(t * 1.4 + x) * 2) }), x, y);
    if (this.cat) put(g, spr('cat', { f: Math.sin(t * 2) > .6 ? 1 : 0, awake: this.awake > t ? 1 : 0 }), this.cat[0], this.cat[1]);
    // 晾衣绳
    const lx = this.bx + this.bw - 2, ly = this.by + 22; if (this.W - lx > 60) { const lw = Math.min(84, this.W - lx - 8); g.fillStyle = '#8f6450'; g.fillRect(lx + lw, ly - 6, 3, this.gy - ly + 8); g.fillStyle = '#fff6ea'; for (let i = 0; i < lw; i++) g.fillRect(lx + i, ly + Math.round(Math.sin(i / lw * Math.PI) * 5), 1, 1); for (let i = 0; i < Math.floor(lw / 20); i++) { const x = lx + 12 + i * 20, y = ly + Math.round(Math.sin((x - lx) / lw * Math.PI) * 5), s = Math.round(Math.sin(t * 2 + i) * 1.4); if (i % 2) { g.fillStyle = ['#ff9fc0', '#8cc7e8'][i >> 1 & 1]; g.fillRect(x - 6, y, 12, 5); g.fillRect(x - 4 + s, y + 5, 9, 10); g.fillStyle = '#fff'; g.fillRect(x - 2 + s, y + 8, 3, 3); } else put(g, spr('sock'), x + s, y + 9); } }
  }
  rail(g) { // 阳台，画在川军脚前
    const x0 = this.cx - this.hw - 6, w = this.hw * 2 + 12, y = this.by; g.fillStyle = '#96594c'; g.fillRect(x0, y, w, 7); g.fillStyle = '#efbf94'; g.fillRect(x0, y, w, 2); g.fillStyle = '#d99b72'; g.fillRect(x0, y + 2, w, 3); g.fillRect(x0, y - 15, w, 3); g.fillStyle = '#efbf94'; g.fillRect(x0, y - 15, w, 1); g.fillStyle = '#d99b72'; for (let x = x0 + 2; x < x0 + w; x += 11) g.fillRect(x, y - 13, 3, 13); g.fillStyle = '#96594c'; for (let x = x0 + 5; x < x0 + w; x += 11) g.fillRect(x, y - 12, 1, 12); g.fillRect(x0 + 8, y + 7, 4, 6); g.fillRect(x0 + w - 12, y + 7, 4, 6);
    for (let i = 0; i < Math.floor((w - 10) / 14); i++) { const x = x0 + 6 + i * 14, d = Math.round(Math.sin(i * 1.4) * 2) + 11; g.fillStyle = ['#ff8f7d', '#ffd257', '#8cc7e8', '#a6d98a'][i % 4]; for (let k = 0; k < 7; k++) g.fillRect(x + (k >> 1), y + d + k, Math.max(1, 8 - k), 1); }
  }
  dusk(g, p, t) { const e = Math.min(1, Math.max(0, (p - .45) / .5)); if (!e) return; g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = e; g.fillStyle = '#e0b3d2'; g.fillRect(0, 0, this.W, this.H); g.restore(); for (const [x, y, a, b] of this.wins) { g.globalAlpha = e * .85; g.fillStyle = '#ffd98a'; g.fillRect(x - a / 2, y - b / 2, a, b); g.fillStyle = '#fff3dc'; g.fillRect(x - 1, y - b / 2, 2, b); g.fillRect(x - a / 2, y - 1, a, 2); g.globalAlpha = 1; lite(g, x, y, 30, '#ff9a4d', e * .8); } }
}
