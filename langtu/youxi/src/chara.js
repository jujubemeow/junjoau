/* ---------- 颜色 ---------- */
const P = {};
for (const [k, v] of Object.entries({
  W: '#ffffff', K: '#33263f',
  js: '#ffe7d7', jd: '#f4c6b2', xs: '#fff0e8', xd: '#f9cfc6', bl: '#ffa9ad', bl2: '#ffc4c2', lip: '#e0707e', mo: '#a8445a',
  jh: '#3a3f58', jh1: '#2a2c42', jh2: '#5a6484', jh3: '#8d9bbb',
  xh: '#51404f', xh1: '#3a2c3d', xh2: '#7a6172', xh3: '#b0939c',
  jia: '#6b4022', jib: '#c98330', jic: '#ffd56b', xia: '#48293a', xib: '#93505a', xic: '#f0a78f',
  w: '#98a3b8', w1: '#75809a', w2: '#535c78', w3: '#c3cbd8', c: '#fff6ea', c1: '#e8d8cc', gold: '#ffcf5a', nose: '#3a3048',
  r: '#ffffff', r1: '#e8edfb', r2: '#c6d1ee', rb: '#4a4560', rp: '#ffc3c9', rp1: '#f59eab',
  or: '#ff9a4d', or1: '#ea7038', or2: '#ffc27c', lf: '#7cc36a', lf1: '#4e9a5a',
})) P[k] = hex(v);

/* ---------- 眼睛：字符图，K 睫毛 a/b/c 虹膜由深到浅 W 高光 ---------- */
const EYE = {
  x: ['.KKKK.', 'KKKKKK', 'KaaaaK', 'KWWaaK', 'aWWaba', 'aabbba', '.bccW.', '..cc..'],
  xs: ['.KKKK.', 'KKKKKK', 'K.aa.K', '..Wa..', '..aa..', '..bb..', '......', '......'],
  jl: ['......', 'KKK...', 'KKKKKK', '.aWWaK', '.WWabb', '.bbcc.'],
  jr: ['......', '...KKK', 'KKKKKK', 'KWWaa.', 'bWWba.', '.bbcc.'],
  hap: ['......', '......', '.KKKK.', 'KK..KK', 'K....K'], zz: ['......', '......', '......', '......', 'K....K', '.KKKK.'],
  gtl: ['......', '......', 'KK....', '..KKK.', '....KK', '..KKK.', 'KK....'], gtr: ['......', '......', '....KK', '.KKK..', 'KK....', '.KKK..', '....KK'],
};
const blush = (s, x, y, on, k) => { s.rect(x, y, 4, 2, k ? P.bl : P.bl2, on); s.dots(P.bl, `${x},${y + 1} ${x + 2},${y + 1}`, on); };
const at = (x, y, p) => p.map(q => [q[0] + x, q[1] + y]);

/* ---------- 小啾：蓬松碎短发，圆眼，长耳 ---------- */
function xEar(s, x, y, e, far) { // e 0 竖 1 垂
  const d = far ? 1 : -1, a = [[0, 2], [d * 1.5, -8], [d * 2.6, -17]], b = [[0, 1], [d * 6, -5], [d * 10, 5]];
  const p = a.map((q, i) => [x + q[0] + (b[i][0] - q[0]) * e, y + q[1] + (b[i][1] - q[1]) * e]);
  s.limb(p, 6, 6.6, far ? P.r1 : P.r); s.limb([p[1], p[2]], 7, 5, far ? P.r1 : P.r);
  s.limb([[p[0][0], p[0][1] - 2], p[1], [p[1][0] + (p[2][0] - p[1][0]) * .7, p[1][1] + (p[2][1] - p[1][1]) * .7]], 2.4, 3, P.rp, [P.r, P.r1]);
  s.ell(p[2][0], p[2][1] - (e < .5 ? 1.4 : -1), 2.9, 2.3, P.rb); s.dots(P.r2, `${Math.round(p[0][0] - 2)},${Math.round(p[0][1] - 1)}`, [P.r, P.r1]);
}
function headX(s, x, y, o) {
  const e = o.ear ?? 0, lo = BIGHAT[o.hat] || 0, e0 = Math.max(lo, Array.isArray(e) ? e[0] : e), e1 = Math.max(lo, Array.isArray(e) ? e[1] : e), H = P.xh, S = P.xs, on = [S, P.xd];
  const ear = far => o.hood === 'w' ? jEar(s, x + (far ? 10 : -10), y - 13, far ? e1 : e0, far) : xEar(s, x + (far ? 6 : -6) * (lo ? 1.3 : 1), y - (o.hood ? 15 : 13), far ? e1 : e0, far);
  ear(1); hoodBack(s, x, y, o);
  s.blob(at(x, y, [[-15, -2], [-13.4, -10], [-6, -15.4], [4, -15.8], [12.4, -11], [15.4, -4], [13.4, 2], [8, 6], [-8, 7], [-13.6, 3]]), P.xh1);
  s.limb(at(x, y, [[-12, 1], [-15, 4], [-17.6, 4]]), 5, 1, P.xh1); s.limb(at(x, y, [[-10, 5], [-12.6, 8.4], [-15, 8.6]]), 5, 1, P.xh1); s.limb(at(x, y, [[13, -2], [16, 0], [17.6, -.6]]), 4, 1, P.xh1);
  s.blob(at(x, y, [[-11, 1], [-10, -6], [0, -9], [10, -7], [12.6, 1], [11.4, 7], [6, 11.6], [1.4, 12.6], [-4.4, 11.4], [-9.8, 7]]), S);
  s.blob(at(x, y, [[-11, 0], [-6, -4], [4, -4], [12, -1], [10, 1.4], [4, 0], [-4, .4], [-9, 3]]), P.xd, [S]);
  s.dots(P.xd, `${x - 6},${y + 10} ${x - 5},${y + 11} ${x - 4},${y + 11} ${x - 3},${y + 12} ${x - 2},${y + 12} ${x - 1},${y + 12} ${x},${y + 12}`, [S]);
  blush(s, x - 10, y + 8, on, o.blush); blush(s, x + 8, y + 7, on, o.blush);
  const pal = { K: P.K, a: P.xia, b: P.xib, c: P.xic, W: P.W }, m = o.mood, L = o.blink || m === 'zz' ? 'zz' : m === 'happy' ? 'hap' : m === 'shock' ? 'xs' : m === 'dizzy' ? 'gtl' : 'x', R = L === 'gtl' ? 'gtr' : L;
  s.map(x - 8, y, EYE[L], pal); s.map(x + 4, y, EYE[R], pal);
  if (L === 'x') { s.dots(P.K, `${x - 9},${y + 1} ${x + 10},${y + 1} ${x + 10},${y}`); }
  // 嘴：带一点兔牙
  if (o.mouth === 'open') { s.rect(x, y + 9, 4, 3, P.mo); s.dots(P.mo, `${x + 1},${y + 12} ${x + 2},${y + 12}`); s.dots(P.W, `${x + 1},${y + 9} ${x + 2},${y + 9}`); s.dots(P.lip, `${x + 1},${y + 11} ${x + 2},${y + 11}`); }
  else if (o.mouth === 'chew') { s.dots(P.lip, `${x},${y + 9} ${x + 1},${y + 10} ${x + 2},${y + 10} ${x + 3},${y + 9}`); s.ell(x + 8, y + 9, 3.4, 2.8, S); blush(s, x + 7, y + 8, null, 1); }
  else if (m === 'shock') s.rect(x + 1, y + 9, 2, 2, P.mo);
  else if (m === 'dizzy') s.dots(P.lip, `${x - 1},${y + 10} ${x},${y + 9} ${x + 1},${y + 10} ${x + 2},${y + 9} ${x + 3},${y + 10}`);
  else s.dots(P.lip, `${x - 1},${y + 9} ${x},${y + 10} ${x + 1},${y + 10} ${x + 2},${y + 10} ${x + 3},${y + 9}`).dots(P.W, `${x + 1},${y + 11}`);
  // 前发：一缕一缕
  s.blob(at(x, y, [[-14, -2], [-12, -10], [-5, -15], [4, -15.4], [12, -11], [15, -3], [11, -5], [2, -7], [-7, -6], [-12, -1]]), H);
  for (const [p, a, b] of [[[[-11, -8], [-14.6, -3], [-13.6, 3]], 6, 1], [[[-9, -8], [-11.4, -3], [-11, 1]], 5, 1], [[[-5, -9], [-8, -4], [-7.4, -.4]], 6, 1], [[[-1, -9], [-3.4, -5], [-2, -1.4]], 6, 1], [[[4, -10], [1.4, -6], [3, -1.6]], 5, 1], [[[8, -9], [8, -5], [6.4, -1]], 6, 1], [[[12, -8], [14.4, -3], [13, 3]], 5, 1]]) s.limb(at(x, y, p), a, b, H);
  s.limb(at(x, y, [[0, -14], [1, -18], [5, -19.6]]), 4, 1, H); s.limb(at(x, y, [[-4, -14], [-7, -17], [-11, -16]]), 4, 1, H); s.limb(at(x, y, [[5, -13], [9, -16.6], [13, -16]]), 4, 1, H); s.limb(at(x, y, [[11, -9], [15, -10.4], [17.4, -9]]), 4, 1, H); s.limb(at(x, y, [[-12, -7], [-16, -8], [-18, -6]]), 4, 1, H);
  for (const p of [[[-11, -8], [-9, -11], [-6, -13]], [[-3, -8], [-2, -11]], [[2, -8], [3, -11]], [[8, -8], [8, -10.6]], [[12, -4], [12, -7]], [[-8, -5], [-7, -8]]]) s.limb(at(x, y, p), 1.6, 1, P.xh2, [H]);
  s.dots(P.xh3, `${x - 7},${y - 12} ${x - 6},${y - 12} ${x - 9},${y - 10} ${x - 2},${y - 11} ${x + 3},${y - 11} ${x + 4},${y - 12}`, [H, P.xh2]);
  s.dots(P.xh1, `${x - 10},${y - 4} ${x - 6},${y - 3} ${x - 2},${y - 4} ${x + 3},${y - 4} ${x + 7},${y - 4} ${x + 12},${y - 3} ${x - 3},${y - 5} ${x + 8},${y - 5}`, [H]);
  topOff(s, x, y, o, ear, { l: [x - 5.5, y + 4], r: [x + 6.5, y + 4], R: 5, c: [x + 9, y + 9], n: [x + 1, y + 7] });
}
/* ---------- 川军：侧分微乱的短发，浓眉，眼尾上挑，狼耳 ---------- */
function jEar(s, x, y, e, far) {
  const d = far ? 1 : -1, tx = x + d * (2 + e * 7), ty = y - 12 + e * 9;
  s.blob([[x - 6, y + 4], [x - 5 + (far ? 1 : -e * 2), y - 3 + e * 3], [tx, ty], [x + 5 - (far ? -e * 2 : 1), y - 3 + e * 3], [x + 6, y + 4]], far ? P.w1 : P.w);
  s.blob([[x - 3, y + 3], [tx - d * .6 - 1, ty + 6 - e * 2], [tx - d * .4, ty + 4 - e], [x + 3, y + 3]], P.c); s.limb([[x - d * 2, y + 3], [x + d * .6, y - 3 + e * 3]], 3, 1, P.W, [P.c]); s.limb([[x + 3, y + 3], [x + 2 + d, y - 1 + e * 2]], 2, 1, P.c1, [P.c]);
  s.limb([[tx, ty + 1], [tx, ty + 2]], 2.4, 2, P.w2, [P.w, P.w1]);
}
function headJ(s, x, y, o) {
  const e = o.ear ?? 0, H = P.jh, S = P.js, on = [S, P.jd], m = o.mood;
  const ear = far => o.hood === 'r' ? xEar(s, x + (far ? 7 : -7), y - 15, Math.max(BIGHAT[o.hat] || 0, e), far) : jEar(s, x + (far ? 9 : -9) * (BIGHAT[o.hat] ? 1.2 : 1), y - (o.hood ? 13 : 11), e, far);
  ear(1); hoodBack(s, x, y, o);
  s.blob(at(x, y, [[-14.6, -2], [-13, -10], [-6, -15], [4, -15.6], [12, -11.6], [15, -4], [13.4, 2], [8, 6], [-8, 7], [-13.4, 3]]), P.jh1);
  s.limb(at(x, y, [[-12, 3], [-13.4, 6], [-14.6, 8]]), 5, 1, P.jh1);
  s.blob(at(x, y, [[-11, 1], [-10, -8], [0, -11], [9.6, -9], [12.4, 0], [11.6, 7], [7, 12.4], [2, 13.4], [-4, 12.4], [-10, 7.4]]), S);
  s.blob(at(x, y, [[-11, -2], [-8, -8], [2, -9], [11, -6], [12, -2], [5, -5.4], [-3, -4], [-8, 0], [-10, 3]]), P.jd, [S]);
  s.dots(P.jd, `${x - 6},${y + 11} ${x - 5},${y + 11} ${x - 4},${y + 12} ${x - 3},${y + 12} ${x - 2},${y + 13} ${x - 1},${y + 13} ${x},${y + 13} ${x - 7},${y + 10}`, [S]);
  s.ell(x - 12, y + 3, 2, 2.6, S); s.dots(P.jd, `${x - 12},${y + 3} ${x - 12},${y + 4}`);
  if (o.blush) { blush(s, x - 9, y + 8, on, 1); blush(s, x + 8, y + 7, on, 1); } else { s.rect(x - 9, y + 8, 3, 1, P.bl2, on); s.rect(x + 9, y + 7, 3, 1, P.bl2, on); }
  const pal = { K: P.K, a: P.jia, b: P.jib, c: P.jic, W: P.W };
  const L = o.blink || m === 'zz' ? 'zz' : m === 'happy' ? 'hap' : m === 'dizzy' ? 'gtl' : 'jl', R = L === 'jl' ? 'jr' : L === 'gtl' ? 'gtr' : L;
  s.map(x - 8, y + 1, EYE[L], pal); s.map(x + 4, y + 1, EYE[R], pal);
  // 浓眉
  if (m === 'soft' || m === 'happy') s.dots(P.jh1, `${x - 8},${y - 1} ${x - 7},${y - 2} ${x - 6},${y - 2} ${x - 5},${y - 2} ${x - 4},${y - 2} ${x - 3},${y - 1} ${x + 4},${y - 1} ${x + 5},${y - 2} ${x + 6},${y - 2} ${x + 7},${y - 2} ${x + 8},${y - 2} ${x + 9},${y - 1} ${x - 6},${y - 1} ${x - 5},${y - 1} ${x + 6},${y - 1} ${x + 7},${y - 1}`);
  else s.dots(P.jh1, `${x - 9},${y - 2} ${x - 8},${y - 2} ${x - 7},${y - 2} ${x - 6},${y - 1} ${x - 5},${y - 1} ${x - 4},${y - 1} ${x - 3},${y} ${x + 4},${y} ${x + 5},${y - 1} ${x + 6},${y - 1} ${x + 7},${y - 1} ${x + 8},${y - 2} ${x + 9},${y - 2} ${x + 10},${y - 2} ${x - 8},${y - 1} ${x + 9},${y - 1} ${x - 7},${y - 1} ${x + 8},${y - 1}`);
  if (o.mouth === 'open') { s.rect(x - 1, y + 9, 5, 3, P.mo); s.dots(P.mo, `${x},${y + 12} ${x + 1},${y + 12} ${x + 2},${y + 12}`); s.dots(P.W, `${x - 1},${y + 9} ${x - 1},${y + 10} ${x + 3},${y + 9}`); s.dots(P.lip, `${x + 1},${y + 11} ${x + 2},${y + 11}`); }
  else if (m === 'dizzy') s.dots(P.mo, `${x - 1},${y + 10} ${x},${y + 9} ${x + 1},${y + 10} ${x + 2},${y + 9} ${x + 3},${y + 10}`);
  else s.dots(P.mo, `${x - 1},${y + 9} ${x},${y + 10} ${x + 1},${y + 10} ${x + 2},${y + 10} ${x + 3},${y + 9}`).dots(P.W, `${x + 3},${y + 10}`);
  // 前发：左边大片往左扫，右边短
  s.blob(at(x, y, [[-14, -3], [-13, -10], [-6, -15.4], [4, -16], [12, -12], [15, -4], [13, -5], [8, -10], [5, -11], [0, -8], [-6, -6], [-12, -1]]), H);
  for (const [p, a, b] of [[[[-10, -8], [-13, -2], [-12.4, 4]], 6, 1], [[[-4, -11], [-9, -6], [-11, .4]], 7, 1], [[[1, -12], [-3, -7], [-7.4, -2.4]], 7, 1], [[[4, -12], [2, -8], [-1.6, -4]], 5, 1], [[[8, -12], [12, -7], [11.4, -2]], 6, 1], [[[11, -9], [14.4, -3], [13.4, 3]], 5, 1], [[[5, -13], [7, -9], [6.4, -5.4]], 4, 1]]) s.limb(at(x, y, p), a, b, H);
  s.limb(at(x, y, [[5, -14], [8, -18], [12, -18]]), 3.4, 1, H); s.limb(at(x, y, [[0, -14], [1, -18.4], [4, -19.6]]), 3.4, 1, H); s.limb(at(x, y, [[-5, -13], [-9, -16.4], [-13, -15]]), 3.4, 1, H);
  for (const p of [[[-11, -6], [-8, -11], [-4, -13.4]], [[-6, -5], [-1, -10], [2, -13]], [[9, -10], [12, -7], [12.4, -4]], [[-9, -3], [-6, -7]], [[1, -7], [3, -10]]]) s.limb(at(x, y, p), 1.7, 1, P.jh2, [H]);
  s.dots(P.jh3, `${x - 7},${y - 12} ${x - 6},${y - 12} ${x - 5},${y - 13} ${x},${y - 11} ${x + 1},${y - 12} ${x + 10},${y - 9} ${x + 11},${y - 8}`, [H, P.jh2]);
  s.dots(P.jh1, `${x - 10},${y - 3} ${x - 9},${y - 5} ${x - 4},${y - 6} ${x - 3},${y - 7} ${x + 5},${y - 10} ${x + 5},${y - 11} ${x + 5},${y - 12} ${x + 12},${y - 4}`, [H]);
  topOff(s, x, y, o, ear, { l: [x - 5.5, y + 4], r: [x + 6.5, y + 4], R: 5, c: [x + 9, y + 9], n: [x + 1, y + 7] });
}
/* ---------- 衣服 ---------- */
const FIT = { // t 主色 d 暗 l 亮 s 围巾 p 裤 f 鞋 m 手套/袖口
  j: {
    snow: { t: '#5f6a8a', d: '#454d6c', l: '#7f8bab', s: '#f0605c', s1: '#c43f50', s2: '#ff9a8c', p: '#3e415c', p1: '#2f3148', f: '#8a5f4f', f1: '#64423c', m: '#f0605c', len: 6, kind: 'coat' },
    farm: { t: '#f7efe2', d: '#dccbbb', l: '#ffffff', s: '#7a9c6c', s1: '#557a55', s2: '#a4c48c', p: '#5d7599', p1: '#465a7c', f: '#8a5f4f', f1: '#64423c', m: 0, len: 3, kind: 'apron' },
    pjs: { t: '#6f83b3', d: '#53659a', l: '#93a6d0', s: 0, p: '#6f83b3', p1: '#53659a', f: '#aeb7cb', f1: '#8790aa', m: 0, len: 3, kind: 'pj', star: '#ffe39a' }
  },
  x: {
    snow: { t: '#fff3dc', d: '#ecd2b4', l: '#ffffff', s: '#8cc7e8', s1: '#5f9fce', s2: '#c3e6f6', p: '#a68a8c', p1: '#866c74', f: '#c98f6b', f1: '#a06a52', m: '#8cc7e8', len: 5, kind: 'duffle' },
    farm: { t: '#ffd9a0', d: '#f0b478', l: '#ffecc8', s: 0, p: '#7ea6cf', p1: '#5f85b4', f: '#f08a6c', f1: '#c9644f', m: 0, len: 1, kind: 'dunga' },
    pjs: { t: '#ffd7dc', d: '#f2b0ba', l: '#ffecee', s: 0, p: '#ffd7dc', p1: '#f2b0ba', f: '#ffffff', f1: '#d5daf0', m: 0, len: 3, kind: 'pj', star: '#ff9a4d' }
  }
};
for (const a of Object.values(FIT)) for (const f of Object.values(a)) for (const k in f) if (typeof f[k] === 'string' && f[k][0] === '#') f[k] = hex(f[k]);
/* 尾巴：带毛尖的大蓬尾 */
function bush(s, q, w, cols, lift = 0) {
  const [A, B, C1, D] = cols; s.limb([q[0], q[1]], w * .5, w, A); s.limb([q[1], q[2]], w, w * 1.12, A); s.limb([q[2], q[3]], w * 1.1, 2, A);
  for (let i = 0; i < 4; i++) { const t = i / 3, a = q[1], b = q[2], x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, nx = -(b[1] - a[1]), ny = b[0] - a[0], n = Math.hypot(nx, ny) || 1; for (const g of [1, -1]) s.limb([[x + nx / n * g * w * .36, y + ny / n * g * w * .36], [x + nx / n * g * w * .66 + (b[0] - a[0]) * .22, y + ny / n * g * w * .66 + (b[1] - a[1]) * .22]], 3.6, 1, A); }
  s.limb([[q[1][0], q[1][1]], q[2]], w * .34, w * .4, C1, [A]); s.limb([[q[1][0] + 2, q[1][1] + 2], [q[2][0] + 2.6, q[2][1] + 1]], 2, 2.6, B, [A]);
  s.limb([[(q[2][0] * 1.2 + q[3][0]) / 2.2, (q[2][1] * 1.2 + q[3][1]) / 2.2], q[3]], w * .82, 2, D, [A, B, C1]);
}
const jTail = (s, x, y, a = 0, up = 0) => bush(s, [[x, y], [x - 7, y + 3 - up * 4], [x - 14 - a * 2, y + 1 - up * 14], [x - 19 - a * 5, y - 7 - a * 3 - up * 16 + 14 * (1 - up)]], 13, [P.w, P.w1, P.w3, P.w2]);
const xTail = (s, x, y, a = 0) => { s.ell(x, y - a, 5.4, 5, P.r); s.dots(P.r, `${x - 5},${y - 4 - a} ${x - 6},${y + 1 - a} ${x - 2},${y - 6 - a}`); s.ell(x + 1, y + 2 - a, 3.6, 2.4, P.r1, [P.r]); s.dots(P.r2, `${x - 2},${y + 3 - a} ${x},${y + 4 - a} ${x - 4},${y + 1 - a}`, [P.r, P.r1]); };
/* 腿脚与手的关键点：腿 [近脚x,y, 远脚x,y]，手 [近手x,y, 远手x,y] 相对肩线 */
const POSE = {
  stand: { l: [-4, 0, 4, 0], a: [-10, 11, 10, 11] }, walk0: { l: [-8, -1, 7, 0], a: [-6, 11, 8, 8], b: 0 }, walk1: { l: [-3, 0, 3, -3], a: [-10, 11, 10, 11], b: -1 }, walk2: { l: [6, 0, -7, -1], a: [-12, 9, 6, 11], b: 0 }, walk3: { l: [2, -3, -2, 0], a: [-10, 11, 10, 11], b: -1 },
  run0: { l: [-13, -5, 10, -1], a: [-13, 6, 13, 3], b: -2, lean: 3 }, run1: { l: [-7, -5, 5, 0], a: [-11, 9, 11, 6], b: 0, lean: 3 }, run2: { l: [9, -1, -12, -6], a: [-4, 10, 7, 10], b: -2, lean: 3 }, run3: { l: [4, 0, -7, -5], a: [-8, 10, 10, 8], b: 0, lean: 3 },
  jump: { l: [-9, -5, 8, -4], a: [-13, -1, 14, -2], b: -2, lean: 2 }, reach: { l: [-4, 0, 5, 0], a: [6, 5, 15, 3], b: 0, lean: 1 }, hold: { l: [-4, 0, 4, 0], a: [-3, 9, 8, 9], b: 0 }, up: { l: [-4, 0, 4, 0], a: [-14, -9, 14, -9], b: 0 }, toss: { l: [-5, 0, 5, 0], a: [4, 6, 14, -7], b: 0 }, sit: { l: [6, 1, 13, 1], a: [-7, 9, 9, 9], b: 0, sit: 1 }, wave: { l: [-4, 0, 4, 0], a: [-10, 11, 15, -8], b: 0 }
};
function human(who, o = {}) {
  const J = who === 'j', K = POSE[o.pose || 'stand'], F0 = FIT[who][o.fit || 'snow'], F = NECKC[o.neck] ? { ...F0, ...NECKC[o.neck] } : o.neck && F0.kind !== 'apron' ? { ...F0, s: 0 } : F0, s = new Spr(96, 98, 48, 92), b = (K.b || 0) + (o.bob || 0);
  const leg = K.sit ? 3 : J ? 14.4 : 12, th = J ? 15.6 : 14, sh = J ? 9 : 7.6, hip = -leg + b, top = hip - th, ln = K.lean || 0, hw = (J ? 9 : 8.6) + (F.len > 3 ? 1.6 : 0), hem = K.sit ? 1 : F.len;
  const hx = ln + 1, hy = Math.round(top - (J ? 9.6 : 9)) + (o.nod || 0);
  if (!o.noTail && !o.only) (F.hood === 'w' || F.hood === 'r' ? F.hood === 'w' : J) ? jTail(s, -7, hip - 1, o.tail || 0, o.tailUp ?? .35) : xTail(s, -10, hip - 1, o.tail || 0);
  if (!o.only) { if (BACK[o.hat]) BACK[o.hat](s, hx, hy, top, hip); if (BACK[F.back]) BACK[F.back](s, hx, hy, top, hip, F); }
  const lw = J ? 7 : 6.2, legF = (x, y, x0, c, f, f1) => { s.limb([[x0, hip], [x0 + (x - x0) * .5 + (K.sit ? 0 : 1), (hip + y) / 2 - 1], [x, y - 3]], lw, lw - .6, c); s.limb([[x, y - 4], [x, y - 2.4]], lw + .8, lw + .8, f); s.limb([[x - 1, y - 2], [x + 3, y - 1.8]], 4.8, 4.2, f); s.rect(x - 4, y, 9, 1, f1, [f]); s.rect(x - 5, Math.round(y) + 1, 12, 3, 0); if (F.f === FIT.x.snow.f || F.f === FIT.j.snow.f) s.limb([[x - 2, y - 6], [x + 2, y - 6]], 2.6, 2.6, P.W); };
  const slv = F.kind === 'apron' || F.short ? .5 : 1, skin = J ? P.js : P.xs, armF = (x, y, x0, c, far) => {
    const h = [x + ln * .6 + Math.sign(x) * (J && Math.abs(x) > 8 ? 1.4 : 0), top + 2 + y], el = [(x0 + h[0]) / 2 + Math.sign(x0) * 1.6, (top + 3 + h[1]) / 2 + .6], aw = J ? 6.4 : 6;
    s.limb([[x0, top + 3.6], el, h], aw - .6, aw, slv < 1 ? skin : c); if (slv < 1) s.limb([[x0, top + 3.6], el], aw + (F.puff || 0), aw + .8 + (F.puff || 0), c); if (F.wide) { s.limb([el, h], aw, aw + F.wide, c); s.limb([[h[0] - 3, h[1] - .6], [h[0] + 3, h[1] - .6]], 2, 2, F.cuff || F.d, [c]); }
    if (!far) hand = h; if (o.only) return; s.ell(h[0], h[1], 2.8, 2.7, F.m || (far ? (J ? P.jd : P.xd) : skin)); if (F.kind === 'coat' || F.kind === 'duffle') s.limb([[h[0] - 1, h[1] - 2.6], [h[0] + 1, h[1] - 2.6]], 3, 3, P.W, [c]);
  };
  let hand; const front = Math.abs(K.a[0]) < 8 || K.a[0] > 0;
  armF(K.a[2], K.a[3], sh - 1.4 + ln * .6, F.d, 1);
  if (!o.only) legF(K.l[2], K.l[3], 3.4, F.p1, F.f1, mix(F.f1, P.K, .3)); if (!o.only) legF(K.l[0], K.l[1], -3, F.p, F.f, F.f1);
  // 身子：圆润的 A 字
  const T = [[-sh + ln * .6, top + 2], [-sh + 3 + ln, top - .6], [sh - 2 + ln, top - .6], [sh + ln * .6, top + 2], [hw - .4, hip - 4], [hw + .6, hip + hem - 1], [hw - 2, hip + hem + .6], [-hw + 2, hip + hem + .6], [-hw - .6, hip + hem - 1], [-hw + .4, hip - 4]];
  s.poly(T, F.t); s.poly([[-sh - 1, top + 2], [-sh + 3 + ln * .6, top + 4], [-hw + 3, hip + hem + 1], [-hw - 2, hip + hem + 1]], F.d, [F.t]); s.poly([[sh - 2 + ln, top + 1], [sh + ln, top + 4], [hw + 1, hip + hem], [hw - 1.6, hip + hem]], F.l, [F.t]); s.rect(-14, Math.round(hip + hem), 30, 1, F.d, [F.t, F.l]);
  const tx = i => Math.round(2 + ln * (1 - i / th)), ty = i => Math.round(top + i);
  if (F.kind === 'coat') { for (let i = 3; i < th + hem; i++) s.set(tx(i), ty(i), F.d, [F.t]); for (const i of [6, 11]) s.dots(P.gold, `${tx(i) + 2},${ty(i)} ${tx(i) - 3},${ty(i)}`, [F.t, F.l]); s.rect(-7, ty(th - 1), 5, 1, F.d, [F.t]); s.rect(5, ty(th - 1), 4, 1, F.d, [F.t, F.l]); }
  if (F.kind === 'duffle') { for (let i = 3; i < th + hem; i++) s.set(tx(i), ty(i), F.d, [F.t]); for (const i of [5, 10, 15]) { s.rect(tx(i) - 2, ty(i), 5, 1, hex('#a06a52'), [F.t, F.l, F.d]); s.set(tx(i) - 2, ty(i) + 1, hex('#d29a72')); s.set(tx(i) + 2, ty(i) + 1, hex('#d29a72')); } s.rect(-14, Math.round(hip + hem) - 1, 30, 2, P.W, [F.t, F.l, F.d]); s.rect(-6, ty(th), 4, 1, F.d, [F.t]); s.rect(5, ty(th), 4, 1, F.d, [F.t, F.l]); }
  if (F.kind === 'apron') { s.poly([[-3 + ln * .5, top + 5], [7 + ln * .5, top + 5], [hw - 1, hip - 2], [hw - .6, hip + hem + 1], [-hw + 4, hip + hem + 1], [-hw + 3, hip - 2]], F.s, [F.t, F.l, F.d]); s.poly([[-hw + 3, hip - 2], [-2, top + 5], [-3, hip + 4], [-hw + 3, hip + 4]], F.s1, [F.s]); s.rect(0, Math.round(hip) - 3, 5, 1, F.s1, [F.s]); s.dots(P.or, `1,${Math.round(hip) - 1} 2,${Math.round(hip) - 1} 3,${Math.round(hip) - 1} 2,${Math.round(hip)}`); s.dots(P.lf1, `2,${Math.round(hip) - 2}`); s.dots(F.s1, `${-3 + (ln >> 1)},${ty(3)} ${-3 + (ln >> 1)},${ty(4)} ${7 + (ln >> 1)},${ty(3)} ${7 + (ln >> 1)},${ty(4)}`); }
  if (F.kind === 'dunga') { const q = [F.t, F.l, F.d]; s.poly([[-3 + ln * .5, top + 5.4], [6 + ln * .5, top + 5.4], [hw - .4, hip - 3], [hw, hip + 2], [-hw, hip + 2], [-hw + .4, hip - 3]], F.p, q); s.poly([[-hw - 1, hip - 3], [-3, top + 6], [-hw + 4, hip + 2], [-hw - 1, hip + 2]], F.p1, [F.p]); s.limb([[-3 + ln * .5, top + 6], [-4 + ln * .6, top]], 2, 2, F.p, q); s.limb([[6 + ln * .5, top + 6], [6 + ln * .8, top]], 2, 2, F.p, q); s.dots(P.gold, `${-3 + (ln >> 1)},${ty(6)} ${6 + (ln >> 1)},${ty(6)}`); s.rect(0, ty(8), 5, 3, F.p1, [F.p]); s.dots(P.or, `1,${ty(7)} 2,${ty(7)} 1,${ty(8)} 2,${ty(8)} 2,${ty(9)}`); s.dots(P.lf, `1,${ty(6)} 3,${ty(6)}`); }
  if (F.kind === 'pj') { s.dots(F.star, `-5,${ty(5)} -4,${ty(11)} 6,${ty(8)} 5,${ty(13)} -2,${ty(15)} 0,${ty(8)}`, [F.t, F.l, F.d]); for (let i = 3; i < th + 2; i++) s.set(tx(i) + 1, ty(i), F.d, [F.t]); s.dots(P.W, `${tx(6) + 2},${ty(6)} ${tx(11) + 2},${ty(11)}`); if (!o.only) s.poly([[-2 + ln, top - 1], [6 + ln, top - 1], [2 + ln, top + 3]], J ? P.jd : P.xd); }
  if (CUT[F.kind]) CUT[F.kind](s, F, { th, hem, hip, hw, sh, ln, tx, ty, top, J, bot: Math.round(hip + hem), q: [F.t, F.l, F.d], bow: !o.neck, sit: K.sit, run: Math.abs(K.l[0]) > 6 && !K.sit, only: o.only, tail: o.tail || 0 });
  if (!front) armF(K.a[0], K.a[1], -sh + 1.6 + ln * .6, F.t, 0);
  if (F.s && F.kind !== 'apron') { // 围巾
    const fl = o.flow || 0;
    if (fl) { s.limb([[-4 + ln, top + 1], [-12, top + 1 - fl], [-19, top + 4 - fl * 2]], 5, 5.6, F.s1); s.dots(F.s2, `-20,${Math.round(top + 3 - fl * 2)} -21,${Math.round(top + 5 - fl * 2)} -20,${Math.round(top + 6 - fl * 2)}`); }
    else { s.limb([[-3 + ln, top + 1], [-5, top + 10]], 5, 5.4, F.s); s.rect(-8, ty(8), 7, 1, F.s2, [F.s]); s.dots(F.s1, `-7,${ty(12)} -5,${ty(12)} -3,${ty(12)}`); s.limb([[-3, top + 3], [-3.6, top + 10]], 1.4, 1.4, F.s1, [F.s]); }
    s.limb([[-6 + ln, top + .4], [1 + ln, top + 2], [8 + ln, top + .2]], 6, 6, F.s); s.dots(F.s1, `${-4 + ln},${ty(2)} ${-1 + ln},${ty(3)} ${2 + ln},${ty(4)} ${5 + ln},${ty(3)} ${8 + ln},${ty(2)} ${-2 + ln},${ty(4)} ${1 + ln},${ty(5)}`, [F.s]); s.dots(F.s2, `${-5 + ln},${ty(0)} ${-3 + ln},${ty(1)} ${7 + ln},${ty(0)} ${9 + ln},${ty(-1)}`, [F.s]);
  } else if (!o.only && (F.kind === 'apron' || F.kind === 'dunga' || F.open)) s.rect(-2 + ln, ty(-2), 6, 3, J ? P.jd : P.xd);
  if (NECK[o.neck]) NECK[o.neck](s, 1 + ln, top + 2, 1);
  if (!o.only) (J ? headJ : headX)(s, hx, hy, F.hood ? { ...o, hood: F.hood, hc: F.hc || F.t, hd: F.hdd || F.d } : o);
  if (front) armF(K.a[0], K.a[1], -sh + 2.4 + ln * .6, F.t, 0);
  if (HAND[o.hand] && hand) HAND[o.hand](s, Math.round(hand[0]), Math.round(hand[1]));
  s.line(); s.hx = hx; s.hy = hy; s.top = top; return s;
}
/* ---------- 北极兔：雪团子 ---------- */
function hEar(s, x, y, e, far) { const p = [[x, y], [x - 1 - e * 6, y - 7 + e * 4.6], [x - 1.6 - e * 11, y - 14 + e * 13]]; s.limb(p, 5, 5.6, far ? P.r1 : P.r); if (!far) s.limb([[x, y - 2], p[1], [(p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2]], 2, 2, P.rp, [P.r]); s.ell(p[2][0], p[2][1], 2.7, 2.4, P.rb); }
function hHead(s, x, y, o) {
  const e = Math.max(o.ear || 0, BIGHAT[o.hat] || 0); if (o.neck) petNeck(s, x - 2, y + 8, .85, o.neck); hEar(s, x + 4, y - 6, e, 1);
  s.blob([[x - 9, y + 1], [x - 7, y - 6], [x, y - 9], [x + 7, y - 6], [x + 10, y + 1], [x + 7, y + 6], [x, y + 8], [x - 7, y + 6]], P.r); s.blob([[x - 8, y + 5], [x, y + 5], [x + 8, y + 4], [x + 6, y + 8], [x - 6, y + 8]], P.r1, [P.r]);
  s.rect(x - 3, y + 3, 3, 2, P.bl2, [P.r, P.r1]); s.rect(x + 8, y + 3, 2, 2, P.bl2, [P.r, P.r1]);
  const m = o.mood; const ex = a => { if (o.blink || m === 'zz') s.dots(P.K, `${a},${y + 1} ${a + 1},${y + 2} ${a + 2},${y + 2} ${a + 3},${y + 1}`); else if (m === 'happy') s.dots(P.K, `${a},${y + 1} ${a + 1},${y} ${a + 2},${y} ${a + 3},${y + 1}`); else if (m === 'dizzy') s.dots(P.K, `${a},${y - 1} ${a + 1},${y} ${a + 2},${y + 1} ${a},${y + 1} ${a + 2},${y - 1}`); };
  ex(x - 2); ex(x + 5); if (!(o.blink || m)) { s.map(x - 2, y - 2, ['.KK.', 'KWWK', 'KWaK', 'KaaK', '.bb.'], { K: P.K, a: P.xia, b: P.xib, W: P.W }); s.map(x + 5, y - 2, ['.KK', 'KWK', 'KWa', 'Kaa', '.b.'], { K: P.K, a: P.xia, b: P.xib, W: P.W }); }
  s.dots(P.rp1, `${x + 3},${y + 2} ${x + 4},${y + 2}`); s.dots(P.lip, `${x + 1},${y + 4} ${x + 2},${y + 5} ${x + 3},${y + 5} ${x + 4},${y + 5} ${x + 5},${y + 4}`); if (o.mouth === 'open') s.rect(x + 2, y + 5, 3, 2, P.mo); if (o.mouth === 'chew') s.dots(P.W, `${x + 3},${y + 5} ${x + 3},${y + 6}`);
  if (FACE[o.face]) FACE[o.face](s, { l: [x, y], r: [x + 6.6, y], R: 3.4, c: [x - 3, y + 4], n: [x + 3, y + 3], pet: 1 }); if (o.hat) HAT[o.hat](s, x + 1, y - 6, .74);
  hEar(s, x - 3, y - 6, e, 0);
}
function hare(o = {}) {
  const p = o.pose || 'sit', s = new Spr(72, 68, 34, 62);
  const foot = (a, b, w, c) => s.limb([a, b], w, w - .6, c || P.r);
  if (p === 'sit' || p === 'eat') {
    s.ell(-12, -6 - (o.tail || 0), 4.6, 4.2, P.r); s.ell(-11, -4, 2.6, 2, P.r1, [P.r]);
    s.blob([[-11, -4], [-10, -12], [-3, -17], [6, -15], [9, -8], [8, -1], [0, 0], [-8, 0]], P.r); s.blob([[-10, -2], [-9, -9], [-3, -9], [1, -3], [-2, 0], [-8, 0]], P.r1, [P.r]); foot([-5, -2], [3, -2], 4.6); s.dots(P.r2, '3,-1 1,-1 -4,-4 -2,-5 0,-4'); foot([6, -5], [8, -2], 4.4);
    if (p === 'eat') { foot([4, -9], [9, -9], 4); }
    hHead(s, 4, -20 + (o.nod || 0), o); if (p === 'eat') carrotOn(s, 13, -13, 1);
  } else if (p === 'tall') {
    s.ell(-8, -14, 4, 3.8, P.r); s.limb([[2, -12], [4, -6], [3, -2]], 6, 4, P.r1); foot([2, -2], [8, -2], 4, P.r1); s.blob([[-7, -10], [-6, -24], [0, -29], [6, -25], [7, -12], [0, -7]], P.r); s.blob([[-7, -10], [-6, -20], [-3, -14], [0, -8]], P.r1, [P.r]); s.limb([[-3, -12], [-2, -6], [-4, -2]], 7, 4.4, P.r); foot([-5, -2], [2, -2], 4.4); foot([3, -22], [8, -18], 4); s.dots(P.r2, '8,-17 6,-17 -1,-1 1,-1'); hHead(s, 2, -34 + (o.nod || 0), o);
  } else if (p === 'zz') { s.ell(-13, -5, 4.4, 4, P.r); s.blob([[-13, -2], [-11, -9], [-3, -12], [6, -10], [10, -4], [8, 0], [-10, 0]], P.r); s.blob([[-12, -1], [-6, -4], [2, -2], [8, -1], [6, 0], [-10, 0]], P.r1, [P.r]); hHead(s, 6, -9, { mood: 'zz', ear: 1 }); }
  else {
    const f = p === 'jump' ? 0 : o.f || 0, R = [[-15, 0, [9, -8], [19, -5], [-9, -8], [-19, -4], 0], [-14, 2, [8, -7], [11, -2], [-9, -9], [-15, -6], 1], [-15, 4, [6, -6], [1, -2], [-5, -7], [6, -2], 2], [-16, 1, [9, -9], [14, -9], [-7, -7], [-8, -2], 1]][f], [y, b, f1, f2, b1, b2] = R;
    s.ell(-14 + b, y - 1, 4.4, 4.2, P.r); s.limb([[-6 + b, y + 2], [b1[0] + 3, b1[1]], [b2[0] + 4, b2[1]]], 7, 3.6, P.r1); s.limb([[7, y + 2], [f1[0] + 1, f1[1]], [f2[0] + 3, f2[1]]], 5, 3.4, P.r1);
    s.blob([[-13 + b, y + 1], [-10 + b, y - 6 - b * .6], [0, y - 7 - b * .7], [9, y - 5], [11, y + 2], [3, y + 5], [-7, y + 5]], P.r); s.blob([[-12 + b, y + 3], [0, y + 2], [9, y + 3], [2, y + 6], [-8, y + 6]], P.r1, [P.r]);
    s.limb([[-7 + b, y + 1], b1, b2], 8, 4, P.r); s.limb([[7, y + 1], f1, f2], 5.6, 3.8, P.r); hHead(s, 13, y - 7, { ...o, ear: o.ear ?? [1, .85, .5, .8][f] });
  }
  return s.line();
}
/* ---------- 灰狼：圆脸，厚胸毛 ---------- */
function wEar(s, x, y, e, far) { const tx = x - 1 - e * 7, ty = y - 10 + e * 8; s.blob([[x - 5, y + 4], [x - 5 - e * 2, y - 3 + e * 3], [tx, ty], [x + 4, y - 2 + e * 2], [x + 5, y + 4]], far ? P.w1 : P.w); if (!far) s.blob([[x - 2, y + 3], [tx, ty + 4 - e], [x + 2, y + 3]], P.c); s.set(tx, ty + 1, P.w2, [P.w, P.w1]); }
function wHead(s, x, y, o) {
  const e = o.ear || 0, m = o.mood; if (o.neck) petNeck(s, x - 2, y + 11, 1.1, o.neck); wEar(s, x + 6, y - 9, e, 1);
  s.blob([[x - 12, y + 2], [x - 10, y - 7], [x - 2, y - 11.4], [x + 7, y - 9], [x + 11, y - 1], [x + 9, y + 7], [x, y + 10], [x - 9, y + 8]], P.w);
  for (const [a, b] of [[[-10, 3], [-15, 5]], [[-9, 6], [-13, 9]], [[-6, 8], [-8, 12]]]) s.limb([[x + a[0], y + a[1]], [x + b[0], y + b[1]]], 4.6, 1, P.w);
  s.blob([[x - 3, y - 11], [x + 4, y - 11], [x + 4, y - 5], [x, y - 3], [x - 3, y - 6]], P.w1, [P.w]);
  s.blob([[x - 11, y + 5], [x - 7, y + 1], [x - 2, y + 3], [x + 4, y], [x + 10, y + 1], [x + 10, y + 7], [x + 2, y + 11], [x - 7, y + 10]], P.c, [P.w]); s.limb([[x - 9, y + 7], [x - 12, y + 9]], 3, 1, P.c, [P.w]);
  s.blob([[x + 2, y + 3], [x + 7, y + 1], [x + 14, y + 2.4], [x + 14.6, y + 5.4], [x + 9, y + 8.4], [x + 3, y + 7.6]], P.c); s.blob([[x + 3, y + 7], [x + 9, y + 6.6], [x + 14, y + 5.4], [x + 9, y + 9], [x + 4, y + 9]], P.c1, [P.c]);
  s.rect(x + 12, y + 1, 4, 2, P.nose); s.rect(x + 13, y + 3, 2, 1, P.nose); s.set(x + 13, y + 1, P.w3);
  if (o.mouth === 'open') { s.blob([[x + 5, y + 6], [x + 12, y + 5.6], [x + 11, y + 9.6], [x + 7, y + 10]], P.mo); s.rect(x + 7, y + 8, 3, 3, P.bl); s.dots(P.W, `${x + 11},${y + 6} ${x + 6},${y + 6}`); } else s.dots(P.w2, `${x + 7},${y + 6} ${x + 8},${y + 7} ${x + 9},${y + 7} ${x + 10},${y + 6} ${x + 11},${y + 6} ${x + 12},${y + 5} ${x + 13},${y + 4}`);
  s.dots(P.c, `${x},${y - 6} ${x + 1},${y - 6} ${x + 8},${y - 5} ${x - 1},${y - 5}`);
  const pal = { K: P.K, a: P.jia, b: P.jib, c: P.gold, W: P.W };
  if (o.blink || m === 'zz') s.dots(P.K, `${x - 2},${y} ${x - 1},${y + 1} ${x},${y + 1} ${x + 1},${y + 1} ${x + 2},${y} ${x + 7},${y} ${x + 8},${y + 1} ${x + 9},${y}`); else if (m === 'happy') s.dots(P.K, `${x - 2},${y} ${x - 1},${y - 1} ${x},${y - 1} ${x + 1},${y - 1} ${x + 2},${y} ${x + 7},${y} ${x + 8},${y - 1} ${x + 9},${y}`);
  else if (m === 'dizzy') s.dots(P.K, `${x - 2},${y - 2} ${x - 1},${y - 1} ${x},${y} ${x + 1},${y + 1} ${x + 1},${y - 2} ${x},${y - 1} ${x - 1},${y} ${x - 2},${y + 1} ${x + 7},${y - 1} ${x + 8},${y} ${x + 9},${y + 1} ${x + 9},${y - 1} ${x + 7},${y + 1}`);
  else { s.map(x - 3, y - 4, ['K....', 'KKKK.', '.WWaK', '.Wcba', '.ccb.'], pal); s.map(x + 6, y - 4, ['...K', 'KKKK', 'WWa.', 'Wcb.', '.c..'], pal); }
  s.rect(x - 4, y + 3, 3, 1, P.bl2, [P.w, P.c]); if (o.blush) s.rect(x - 4, y + 2, 4, 2, P.bl, [P.w, P.c]);
  if (FACE[o.face]) FACE[o.face](s, { l: [x - 1, y - 2], r: [x + 8, y - 2], R: 4, c: [x - 2, y + 4], n: [x + 13, y + 2], pet: 2 }); if (o.hat) { HAT[o.hat](s, x + 1.5, y - 10, .86); }
  wEar(s, x - (BIGHAT[o.hat] ? 7 : 5), y - 9, e, 0);
}
function wolf(o = {}) {
  const p = o.pose || 'stand', s = new Spr(116, 80, 56, 74), f = o.f || 0, A = P.w, B = P.w1;
  const lg = (pts, c, w = 7) => { s.limb(pts, w, 5, c); const e = pts[pts.length - 1]; s.limb([[e[0], e[1] - .4], [e[0] + 2, e[1]]], 5, 4.6, c === B ? P.c1 : P.c); };
  const ruff = (x, y) => { s.blob([[x - 5, y - 6], [x + 5, y - 6], [x + 9, y + 1], [x + 5, y + 9], [x - 1, y + 7], [x - 6, y + 2]], P.c, null); s.limb([[x + 1, y + 6], [x + 1, y + 12]], 5, 1, P.c); s.limb([[x + 5, y + 5], [x + 7, y + 10]], 4, 1, P.c); s.limb([[x - 3, y + 4], [x - 5, y + 9]], 4, 1, P.c); s.dots(P.c1, `${x},${y + 4} ${x + 1},${y + 5} ${x + 4},${y + 3} ${x - 3},${y + 2} ${x + 5},${y + 6}`, [P.c]); };
  const tail = (x, y, up) => bush(s, [[x, y], [x - 7, y - up * 3], [x - 14 - (o.tail || 0) * 2, y + 6 - up * 9], [x - 21 + up * -4 - (o.tail || 0) * 4, y + 13 - up * 18 + (o.tail || 0) * 3]], 12, [P.w, P.w1, P.w3, P.w2]);
  if (p === 'stand' || p === 'walk') {
    const g = p === 'walk' ? [[5, -4], [1, 1], [-5, 4], [0, 0]][f] : [0, 0], y = p === 'walk' && f % 2 ? -1 : 0; tail(-18, -21 + y, .2);
    lg([[11, -14], [12 + g[1], -3]], B); lg([[-10, -14], [-10 + g[0], -3]], B); s.blob([[-20, -18 + y], [-15, -27 + y], [0, -27 + y], [13, -28 + y], [18, -20 + y], [14, -11 + y], [0, -9 + y], [-15, -10 + y]], A); s.blob([[-17, -24 + y], [-8, -28 + y], [8, -28 + y], [12, -24 + y], [-4, -22 + y]], B, [A]); s.blob([[-12, -10 + y], [2, -13 + y], [10, -9 + y], [0, -7 + y]], P.c, [A]);
    lg([[5, -14], [5 + g[0], -3]], A); s.ell(-13, -15 + y, 6.4, 7, A); lg([[-15, -13], [-16 + g[1], -3]], A); ruff(14, -20 + y); wHead(s, 17, -34 + y + (o.nod || 0), o);
  } else if (p === 'sit') {
    tail(-10, -5, .6); lg([[10, -14], [11, -3]], B); s.blob([[-13, -2], [-13, -12], [-5, -24], [6, -30], [13, -24], [13, -10], [6, 0], [-8, 0]], A); s.blob([[-12, -12], [-5, -23], [4, -28], [0, -18], [-6, -10]], B, [A]); s.ell(-6, -7, 7.4, 6.6, A); s.dots(B, '-1,-12 0,-11 1,-10 1,-9'); lg([[-5, -3], [2, -3]], A, 6); lg([[5, -14], [5, -3]], A); ruff(8, -22); wHead(s, 7, -37 + (o.nod || 0), o);
  } else if (p === 'curl') { s.blob([[-24, -4], [-20, -14], [-6, -19], [10, -17], [20, -9], [20, -2], [8, 0], [-16, 0]], A); s.blob([[-20, -10], [-7, -19], [10, -17], [4, -13], [-10, -10]], B, [A]); wHead(s, 14, -12, { mood: 'zz', ear: .3 }); bush(s, [[-20, -6], [-16, -3], [-4, -3], [10, -3]], 11, [P.w, P.w1, P.w3, P.w2]); }
  else { const R = [[-19, [16, -12], [28, -9], [18, -13], [32, -12], [-17, -11], [-29, -7], [-15, -10], [-25, -5]], [-18, [16, -9], [18, -3], [18, -10], [24, -4], [-18, -12], [-27, -10], [-16, -11], [-22, -8]], [-20, [12, -10], [4, -4], [13, -9], [9, -3], [-11, -10], [0, -3], [-10, -10], [-5, -3]], [-21, [16, -14], [21, -9], [17, -14], [26, -12], [-15, -9], [-16, -3], [-13, -9], [-9, -3]]][p === 'jump' ? 0 : f], y = R[0];
    tail(-17, y - 3, 1); lg([[10, y + 5], R[3], R[4]], B); lg([[-10, y + 5], R[7], R[8]], B); s.blob([[-20, y - 1], [-14, y - 9], [0, y - 8 - (f === 2 ? 3 : 0)], [13, y - 9], [18, y - 2], [13, y + 7], [0, y + 7], [-14, y + 7]], A); s.blob([[-17, y - 6], [-8, y - 10], [8, y - 10], [12, y - 6], [-4, y - 4]], B, [A]); s.blob([[-10, y + 7], [2, y + 4], [12, y + 7], [0, y + 9]], P.c, [A]);
    lg([[6, y + 5], R[1], R[2]], A); s.ell(-13, y + 2, 6.4, 6.4, A); lg([[-14, y + 3], R[5], R[6]], A); ruff(15, y - 1); wHead(s, 21, y - 13, { ...o, ear: o.ear ?? .55 }); }
  return s.line();
}
function carrotOn(s, x, y, k = 1) { s.limb([[x, y], [x - 7 * k, y + 4 * k]], 5, 2, P.or); s.dots(P.or1, `${x - 2},${y + 3} ${x - 4},${y + 4}`, [P.or]); s.limb([[x + 1, y - 1], [x + 4, y - 4]], 2, 1.6, P.lf); s.limb([[x + 1, y - 1], [x + 5, y - 1]], 2, 1.6, P.lf1); }
