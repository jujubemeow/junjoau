/* ---------- 像素画笔：所有角色都由下面的函数逐像素画出来，没有外部图片 ---------- */
const hex = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
const mul = (c, k, b = 0) => { // 乘暗，b 往蓝紫偏
  const r = (c & 255) * k, g = ((c >> 8) & 255) * k, l = ((c >> 16) & 255) * k + b;
  return (0xff000000 | (Math.min(255, l) << 16) | (Math.min(255, g) << 8) | Math.min(255, r)) >>> 0;
};
const mix = (a, b, t) => { const f = s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t); return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0; };
class Spr {
  constructor(w, h, ox = w >> 1, oy = h - 4) { this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.d = new Uint32Array(w * h); }
  set(x, y, c, on) {
    x = Math.round(x) + this.ox; y = Math.round(y) + this.oy;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x; if (on && !on.includes(this.d[i])) return; this.d[i] = c;
  }
  get(x, y) { x += this.ox; y += this.oy; return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[y * this.w + x]; }
  poly(p, c, on) {
    let y0 = 1e9, y1 = -1e9; for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - .5); x < xs[k + 1] + .5; x++) this.set(x, y, c, on);
    }
    return this;
  }
  blob(p, c, on) { // 过点的闭合圆滑曲线
    const o = [], n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[(i + n - 1) % n], b = p[i], d = p[(i + 1) % n], e = p[(i + 2) % n];
      for (let k = 0; k < 7; k++) {
        const t = k / 7, t2 = t * t, t3 = t2 * t;
        o.push([0, 1].map(j => .5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    return this.poly(o, c, on);
  }
  ell(cx, cy, rx, ry, c, on, rot = 0) {
    const R = Math.ceil(Math.max(rx, ry)) + 1, co = Math.cos(rot), si = Math.sin(rot);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const X = Math.round(cx) + x - cx, Y = Math.round(cy) + y - cy, u = X * co + Y * si, v = -X * si + Y * co;
      if ((u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1) this.set(Math.round(cx) + x, Math.round(cy) + y, c, on);
    }
    return this;
  }
  limb(p, w0, w1, c, on) { // 粗线条，两头粗细不同
    let L = 0; const seg = []; for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); L += l; }
    let acc = 0;
    for (let i = 1; i < p.length; i++) {
      const n = Math.max(1, Math.ceil(seg[i - 1] * 2));
      for (let k = 0; k <= n; k++) {
        const t = k / n, g = (acc + t * seg[i - 1]) / (L || 1), r = (w0 + (w1 - w0) * g) / 2;
        const x = p[i - 1][0] + t * (p[i][0] - p[i - 1][0]), y = p[i - 1][1] + t * (p[i][1] - p[i - 1][1]);
        for (let v = Math.floor(y - r); v <= y + r; v++) for (let u = Math.floor(x - r); u <= x + r; u++) if ((u - x) ** 2 + (v - y) ** 2 <= r * r + .1) this.set(u, v, c, on);
      }
      acc += seg[i - 1];
    }
    return this;
  }
  rect(x, y, w, h, c, on) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c, on); return this; }
  dots(c, s, on) { for (const q of s.trim().split(/\s+/)) { const [x, y] = q.split(',').map(Number); this.set(x, y, c, on); } return this; }
  map(x, y, rows, pal) { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch] !== undefined) this.set(x + i, y + j, pal[ch]); })); return this; }
  put(o, dx = 0, dy = 0, flip = false) {
    for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const c = o.d[y * o.w + x]; if (c) this.set((flip ? -(x - o.ox) : x - o.ox) + dx, y - o.oy + dy, c); }
    return this;
  }
  line() { // 软描边：跟着邻近颜色走，暖色用莓果棕，冷色用雾紫
    const s = this.d.slice(), w = this.w;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (s[i]) continue;
      const n = (y && s[i - w]) || (x && s[i - 1]) || (x < w - 1 && s[i + 1]) || (y < this.h - 1 && s[i + w]);
      if (n) { const r = n & 255, b = (n >> 16) & 255; this.d[i] = mix(n, r > b + 14 ? 0xff48306e : 0xff63363c, .66); }
    }
    return this;
  }
  toCanvas() {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    const g = c.getContext('2d'), im = g.createImageData(this.w, this.h); new Uint32Array(im.data.buffer).set(this.d); g.putImageData(im, 0, 0);
    c.ox = this.ox; c.oy = this.oy; return c;
  }
}

