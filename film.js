// The Bean's Descent: an Art Deco film about one coffee bean. Canvas2D, deterministic in t.
import { C, TAU, clamp, lerp, seg, ss, eio, eo, ei, back, mix, rgba, hash, mulberry, goldGrad, gline, airbrush, sunburst,
  stepArchPts, fishScale, chevrons, sparkle, speedLines, glow, vignette, arcPts, toPath, rules } from './engine/deco.js';
import { goldText, subtitleCard, dial, FONTS } from './engine/type.js';
import { buildSign, drawSign, litSequence } from './engine/bulbs.js';
import { DUR, SCENES, HIT, SUBS, events } from './timeline.js';

await Promise.all(['80px Limelight', '80px Poiret', '600 40px Josefin', '80px Italiana'].map(f => document.fonts.load(f)));
const cv = document.getElementById('c'), W = innerWidth, H = innerHeight;
cv.width = W; cv.height = H;
const g = cv.getContext('2d');
const Q = new URLSearchParams(location.search), NOSUB = Q.has('nosub');

// palette: accent = the bean (red cherry → green → bronze), jewel = emerald, metal = gold
const RED = '#c8323c', GREEN = '#5e8c3a', BRONZE = '#9a5a2e', EM = '#1f5c4a', EMD = '#0b2c23', PLUM = '#2b2130', SKY = '#f3c77a';
const stepK = t => Math.floor(t * 12) / 12;   // characters / the bean step on twos

// ---------------------------------------------------------------- shapes
function ellipsePts(cx, cy, rx, ry, rot = 0, n = 56) {
  const o = [], c = Math.cos(rot), s = Math.sin(rot);
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry; o.push([cx + x * c - y * s, cy + x * s + y * c]); }
  return o;
}
// the bean: a hard-edged airbrushed oval with its centre crease, drawn in its own colour (the one colour)
function bean(x, y, s, rot, col, { hot = 0 } = {}) {
  if (hot > 0) glow(g, x, y, s * 3.2, mix(col, '#ffb347', .5), .45 * hot);
  const P = ellipsePts(x, y, s, s * .68, rot);
  airbrush(g, P, { base: col, dir: -2.3, rim: 2.2, rimColor: mix(col, '#ffe7b0', .6) });
  const c = Math.cos(rot), sn = Math.sin(rot), cr = [];
  for (let i = 0; i <= 20; i++) { const k = i / 20 * 2 - 1, lx = k * s * .78, ly = Math.sin(k * Math.PI) * s * .12; cr.push([x + lx * c - ly * sn, y + lx * sn + ly * c]); }
  gline(g, cr, { w: Math.max(1.4, s * .07), color: mix(col, '#000000', .45) });
  gline(g, P, { w: Math.max(1.2, s * .035), closed: true, color: mix(col, '#f3d98b', .55) });
}
function gearPts(cx, cy, r, teeth, rot, depth = .14) {
  const o = [], n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const k = i % 4, a = rot + (Math.floor(i / 4) + [0, .12, .5, .62][k]) / teeth * TAU, rr = k === 1 || k === 2 ? r : r * (1 - depth);
    o.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return o;
}
function gear(cx, cy, r, teeth, rot, { alpha = 1 } = {}) {
  g.save(); g.globalAlpha *= alpha;
  const P = gearPts(cx, cy, r, teeth, rot);
  airbrush(g, P, { base: '#3a2c14', dark: '#0d0904', light: '#7a5a22', rim: 1.6 });
  gline(g, P, { w: 2.2, closed: true });
  gline(g, arcPts(cx, cy, r * .62, 0, TAU, 48), { w: 1.4 });
  for (let i = 0; i < 6; i++) { const a = rot + i / 6 * TAU; gline(g, [[cx + Math.cos(a) * r * .2, cy + Math.sin(a) * r * .2], [cx + Math.cos(a) * r * .6, cy + Math.sin(a) * r * .6]], { w: 1.6 }); }
  g.beginPath(); g.arc(cx, cy, r * .18, 0, TAU); g.fillStyle = goldGrad(g, cx - r * .2, cy - r * .2, cx + r * .2, cy + r * .2, { sheen: .3 }); g.fill();
  g.restore();
}
function medallion(cx, cy, r, num, { fill = '#120d08', alpha = 1, lit = 0 } = {}) {
  g.save(); g.globalAlpha *= alpha;
  if (lit) glow(g, cx, cy, r * 2.6, '#ffcf7a', .4 * lit);
  sunburst(g, cx, cy, { rays: 32, r0: r * 1.08, r1: r * 1.5, mode: 'lines', w: 1.6, alpha: .85 });
  const P = arcPts(cx, cy, r, 0, TAU, 72);
  airbrush(g, P, { base: fill, radial: [cx - r * .3, cy - r * .35, r * 1.3], rim: 2 });
  gline(g, P, { w: 3, double: 6 });
  gline(g, arcPts(cx, cy, r * .8, 0, TAU, 72), { w: 1.2 });
  goldText(g, String(num), cx, cy + r * .36, { size: r * .95, font: FONTS.title, sy: 1.05 });
  g.restore();
}
// two lacquer door leaves closing (k 0 → 1) over the live shot, hinged at the frame edges, meeting on the axis
function doors(k) {
  if (k <= 0) return;
  const w = 960 * eio(k);
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 0 : 1920 - w, x1 = side < 0 ? w : 1920;
    const gr = g.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, side < 0 ? '#050403' : '#17120c'); gr.addColorStop(1, side < 0 ? '#17120c' : '#050403');
    g.fillStyle = gr; g.fillRect(x0, 0, x1 - x0, 1080);
    const e = side < 0 ? x1 : x0;
    rules(g, e - side * 10, 0, e - side * 10, 1080, 3, 7, 1.6);
    g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, 1080); g.clip();
    const cx = side < 0 ? x1 - 300 : x0 + 300;
    chevrons(g, cx - 180, cx + 180, 380, { n: 6, h: 36, rows: 4, gap: 22, w: 1.4 });
    sunburst(g, e, 540, { rays: 18, r0: 30, r1: 520, a0: side < 0 ? Math.PI / 2 : -Math.PI / 2, a1: side < 0 ? Math.PI * 1.5 : Math.PI / 2, mode: 'lines', w: 1.4, alpha: .55 });
    g.restore();
  }
}
function sky(top, bot, y0 = 0, y1 = 1080) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(-2000, -2000, 6000, 6000); }
function sparks(x, y, t0, t, { n = 10, r = 160, seed = 1, size = 26 } = {}) {
  const k = seg(t, t0, t0 + .55); if (k <= 0 || k >= 1) return;
  for (let i = 0; i < n; i++) { const a = hash(seed * 31 + i) * TAU, d = r * eo(k) * (.5 + hash(seed + i * 7) * .6);
    sparkle(g, x + Math.cos(a) * d, y + Math.sin(a) * d, size * (1 - k) * (.6 + hash(i + seed) * .6), { rot: k * 1.5 }); }
}

// ---------------------------------------------------------------- 1. dawn on the hill (0–7)
function terraces(i, top, stepW, stepH, base, col) {
  const pts = [[-200, 2200]];
  for (let x = -200; x <= 2120; x += 8) {
    const d = Math.abs(x - 960), y = top - Math.floor(d / stepW) * stepH;
    pts.push([x, y]);
  }
  pts.push([2120, 2200]);
  airbrush(g, pts, { base: col, dark: mix(col, '#000', .7), light: mix(col, '#9fd6a8', .25), dir: -Math.PI / 2, rim: 0, bbox: [0, top - 400, 1920, top + 400] });
  gline(g, pts.slice(1, -1), { w: 2, sheen: .3 + i * .1 });
  // rows of coffee bushes along each terrace step: small fans
  for (let x = 40 + i * 23; x < 1900; x += 74) {
    const d = Math.abs(x - 960); if (d < 120) continue;
    const y = top - Math.floor(d / stepW) * stepH;
    g.save(); g.globalAlpha = .9; g.beginPath(); g.arc(x, y, 22, Math.PI, TAU); g.fillStyle = mix(col, '#000', .35); g.fill(); g.restore();
    gline(g, arcPts(x, y, 22, Math.PI, TAU, 14), { w: 1.2 });
  }
}
function leaf(x, y, len, ang, open) {
  if (open <= 0) return;
  const L = len * open, c = Math.cos(ang), s = Math.sin(ang), w = L * .32, P = [];
  for (let i = 0; i <= 16; i++) { const k = i / 16, lx = k * L, ly = Math.sin(k * Math.PI) * w; P.push([x + lx * c - ly * s, y + lx * s + ly * c]); }
  for (let i = 16; i >= 0; i--) { const k = i / 16, lx = k * L, ly = -Math.sin(k * Math.PI) * w; P.push([x + lx * c - ly * s, y + lx * s + ly * c]); }
  airbrush(g, P, { base: EM, light: '#3f9a7f', rim: 1.4 });
  gline(g, P, { w: 1.6, closed: true });
  gline(g, [[x, y], [x + L * .92 * c, y + L * .92 * s]], { w: 1.2 });
}
function sceneDawn(t) {
  const push = eio(seg(t, .3, 4.4));
  const by = t < HIT.fall ? 420 : 420 + 1400 * ei(seg(t, HIT.fall, 7.0)) ** .8;
  const fy = lerp(560, 470, push) + (t > HIT.fall ? (by - 420) * .62 : 0);
  const z = lerp(1, 1.85, push);
  g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-960, -fy);
  // sky: warm lacquer black drifting to deep emerald at the horizon
  sky('#0d0b09', '#123a2e', -200, 760);
  const burst = ss(seg(t, HIT.burst, 1.8));
  glow(g, 960, 720, 900, '#f3c77a', .32 * burst);
  sunburst(g, 960, 720, { rays: 56, r0: 120, r1: 160 + 1500 * burst, mode: 'wedges', colorA: 'rgba(201,162,75,.12)' });
  sunburst(g, 960, 720, { rays: 56, r0: 130, r1: 150 + 1300 * burst, mode: 'lines', w: 1.8, alpha: .75 });
  // the sun: an airbrushed gold half-disc on the horizon
  const sr = 120 * eo(seg(t, .2, 1.4)), sy = 720 - 30 * ss(seg(t, 0, 7));
  if (sr > 1) { g.save(); g.beginPath(); g.arc(960, sy, sr, Math.PI, TAU); g.closePath(); g.fillStyle = goldGrad(g, 840, sy - sr, 1080, sy, { sheen: .5 + .2 * Math.sin(t) }); g.fill(); g.restore(); }
  // terraces (back to front), rising in steps away from the axis
  const up = eo(seg(t, .6, 2.0));
  terraces(0, 690 + 80 * (1 - up), 150, 34, 0, '#164a3b');
  terraces(1, 760 + 120 * (1 - up), 120, 40, 0, '#1a5a48');
  terraces(2, 840 + 160 * (1 - up), 96, 46, 0, '#1f6a54');
  // under the hill: earth in section, gold strata, the way down
  g.save(); g.fillStyle = '#0b0805'; g.fillRect(-400, 1000, 2800, 1600); g.restore();
  for (let i = 0; i < 6; i++) chevrons(g, -100, 2020, 1060 + i * 120, { n: 22, h: 26, rows: 2, gap: 10, w: 1.3 });
  // the branch: the gold axis drawing itself down from the top
  gline(g, [[960, -300], [960, 352]], { w: 6, part: ss(seg(t, 0, 1.0)), glow: .4 });
  const lo = ss(seg(t, .6, 1.8));
  [[40, 120, .55], [120, 140, .35], [220, 110, .62], [300, 90, .3]].forEach(([y, L, a], i) => {
    const o = ss(seg(lo, i * .15, .5 + i * .15));
    leaf(960, y, L, -Math.PI / 2 + Math.PI / 2 + a, o); leaf(960, y, L, Math.PI - a, o);
  });
  // the cherry hangs on the axis; at the split its halves open like two door leaves
  const cr = 74, cy = 420, sp = eo(seg(t, HIT.split, HIT.split + .5));
  gline(g, [[960, 340], [960, cy - cr + 6]], { w: 3 });
  if (t < HIT.fall) bean(960, by, 44, 0, GREEN);
  else bean(960, by, 44, stepK(t) * 7, GREEN);
  if (t >= HIT.fall) speedLines(g, 960, by - 40, Math.PI / 2, { n: 5, len: 260 * seg(t, HIT.fall, HIT.fall + .4), spread: 70, w: 5, color: '#a9c97a', alpha: .8 });
  for (const side of [-1, 1]) {
    g.save();
    const hx = 960 + side * cr, fall = ei(seg(t, HIT.split + .3, 7.0));
    g.translate(hx, cy + fall * 500); g.rotate(side * (sp * 1.1 + fall * 1.5)); g.translate(-hx, -cy);
    g.translate(side * sp * 30, 0);
    const P = arcPts(960, cy, cr, side < 0 ? Math.PI / 2 : -Math.PI / 2, side < 0 ? Math.PI * 1.5 : Math.PI / 2, 40);
    P.push(P[0]);
    airbrush(g, P, { base: RED, radial: [960 - 26, cy - 30, cr * 1.4], rim: 2.6, rimColor: '#ffb0a0' });
    if (sp > 0) { g.save(); g.globalAlpha = sp; g.fillStyle = '#f2d6c8'; g.beginPath(); g.ellipse(960 + side * 4, cy, 8 + 10 * sp, cr * .92, 0, 0, TAU); g.fill(); g.restore(); }
    gline(g, P, { w: 2.2, color: '#ff8a7a' });
    g.restore();
  }
  if (sp < 1 && t < HIT.split + .2) { g.save(); g.globalAlpha = .9 * (1 - sp); sparkle(g, 960 - 30, cy - 34, 26 * ss(seg(t, 2.6, 3.4)), { rot: t }); g.restore(); }
  sparks(960, cy, HIT.split, t, { n: 12, r: 220, seed: 3 });
  g.restore();
}

// ---------------------------------------------------------------- 2. floor 3: the roaster (7–12)
function flame(x, base, h, w, ph) {
  const P = [], tip = [x + Math.sin(ph) * w * .25, base - h];
  for (let i = 0; i <= 10; i++) { const k = i / 10; P.push([lerp(x - w / 2, tip[0], k) - Math.sin(k * Math.PI) * w * .12, lerp(base, tip[1], k ** .8)]); }
  for (let i = 10; i >= 0; i--) { const k = i / 10; P.push([lerp(x + w / 2, tip[0], k) + Math.sin(k * Math.PI) * w * .12, lerp(base, tip[1], k ** .8)]); }
  g.save(); g.fillStyle = goldGrad(g, x, base, x, base - h, { sheen: .3, hot: 1 }); g.fill(toPath(P, true)); g.restore();
  gline(g, P, { w: 1.6, closed: true, sheen: .6 });
}
function sceneRoast(t) {
  const u = t - SCENES.roast[0];
  const tilt = lerp(-300, 0, eio(seg(u, 0, 1.1)));
  g.save(); g.translate(0, -tilt);
  sky('#120c08', '#070504', -400, 1080);
  const DX = 960, DY = 560, R = 300;
  // back wall: sunburst from the drum, fish-scale panels at the sides, pilasters
  glow(g, DX, 980, 900, '#ff9a3a', .22 + .1 * seg(u, 1, 4));
  sunburst(g, DX, DY, { rays: 40, r0: R + 40, r1: 1400, mode: 'both', w: 1.4, alpha: .5, colorA: 'rgba(201,120,60,.07)' });
  for (const x of [120, 1580]) fishScale(g, x, 160, 220, 820, 34, { stroke: 'rgba(201,162,75,.45)' });
  for (const x of [380, 1540]) rules(g, x, -400, x, 1080, 3, 9, 1.8);
  medallion(DX, 110, 62, '3', { lit: .4 });
  // hopper chute above the drum
  const ch = [[DX - 90, -420], [DX - 50, DY - R - 10], [DX + 50, DY - R - 10], [DX + 90, -420]];
  airbrush(g, ch, { base: '#2a1f12', rim: 1.4, closed: true }); gline(g, ch, { w: 2.2 });
  // flames under the drum
  for (let i = 0; i < 9; i++) { const x = DX - 320 + i * 80, ph = t * 7 + i * 1.7, h = 130 + 40 * Math.sin(ph) + 30 * Math.sin(ph * 1.7 + i); flame(x, 990, h * (1 + .25 * seg(u, 1, 4)), 70, ph); }
  // the drum
  const rot = u * 1.4;
  g.save(); g.beginPath(); g.arc(DX, DY, R, 0, TAU);
  const dg = g.createRadialGradient(DX, DY + R * .6, 0, DX, DY, R); dg.addColorStop(0, '#5a2a10'); dg.addColorStop(.6, '#1c100a'); dg.addColorStop(1, '#080504');
  g.fillStyle = dg; g.fill(); g.clip();
  for (let i = 0; i < 4; i++) { const a = rot + i / 4 * TAU; gline(g, arcPts(DX + Math.cos(a) * R * .35, DY + Math.sin(a) * R * .35, R * .6, a + .6, a + 2.3, 20), { w: 3, sheen: .5, alpha: .8 }); }
  g.restore();
  // the bean: falls down the chute, tumbles in the drum, green → bronze; it pops on every crackle
  let bx = DX, by, br = stepK(u) * 3.2;
  if (u < .7) by = lerp(-80, DY - 40, ei(seg(u, 0, .7)));
  else { const a = (u - .7) * 2.6 + Math.PI / 2; bx = DX + Math.cos(a) * 70; by = DY + Math.sin(a) * 55; }
  let pop = 0; for (const h of HIT.crackles) pop = Math.max(pop, Math.exp(-Math.max(0, t - h) * 14) * (t >= h - .05 ? 1 : 0) * (t >= h ? 1 : 0));
  const roast = ss(seg(u, 1.4, 4.4)), col = mix(GREEN, BRONZE, roast);
  bean(bx, by, 96 * (1 + .1 * pop), br, col, { hot: .5 * roast + .5 * pop });
  if (u < .7) speedLines(g, bx, by - 70, Math.PI / 2, { n: 5, len: 220, spread: 80, w: 5, color: '#a9c97a', alpha: .7 });
  HIT.crackles.forEach((h, i) => sparks(bx, by, h, t, { n: 8, r: 170, seed: 10 + i, size: 22 }));
  // drum rim: double gold ring with rivets, a porthole
  gline(g, arcPts(DX, DY, R, 0, TAU, 96), { w: 7, double: 12, glow: .3 + .3 * roast });
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.arc(DX + Math.cos(a) * (R + 28), DY + Math.sin(a) * (R + 28), 6, 0, TAU); g.fillStyle = goldGrad(g, DX - R, DY - R, DX + R, DY + R, { sheen: .5 }); g.fill(); }
  g.restore();
  vignette(g, 1920, 1080, .5);
}

// ---------------------------------------------------------------- 3. insert: the floor dial (12–13.5)
function sceneDial(t) {
  const u = t - SCENES.dial[0];
  sky('#0d0b09', '#060504');
  sunburst(g, 960, 700, { rays: 36, r0: 60, r1: 1300, mode: 'lines', w: 1.2, alpha: .35 });
  const r = lerp(330, 400, eo(seg(u, 0, 1.5)));
  const v = 1 / 3 + 1 / 3 * back(seg(t, HIT.dialChunk - .12, HIT.dialChunk + .1), 2.6);
  const tremble = (t > HIT.ticks[0] && t < HIT.dialChunk - .12) ? Math.sin(t * 60) * .004 * (t % .5 < .12 ? 1 : 0) : 0;
  const lit = Math.exp(-Math.max(0, t - HIT.dialChunk) * 4) * (t >= HIT.dialChunk ? 1 : 0);
  dial(g, 960, 700, r, v + tremble, { labels: ['4', '3', '2', '1'], ticks: 30, lit });
  goldText(g, 'LANTAI', 960, 700 + r * .42, { size: r * .11, font: FONTS.sans, weight: 600, track: r * .04, shadow: false, alpha: .8 });
}

// ---------------------------------------------------------------- 4. floor 2: the mill, overhead and mirrored (13.5–20)
// sixteen shards = the halves of an eight-point star's rays
const STAR = []; {
  const Ro = 430, Ri = 150;
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * TAU - Math.PI / 2, tip = [Math.cos(a) * Ro, Math.sin(a) * Ro];
    for (const s of [-1, 1]) { const b = a + s * Math.PI / 8; STAR.push([[0, 0], tip, [Math.cos(b) * Ri, Math.sin(b) * Ri]]); }
  }
}
function millRot(u) { const L = HIT.lock - SCENES.mill[0]; return u < L ? .15 * u + .07 * u * u : millRot(L - 1e-6) + .8 * (1 - Math.exp(-(u - L) * 2.2)); }
function sceneMill(t) {
  const u = t - SCENES.mill[0], rot = millRot(u), CX = 960, CY = 540;
  sky('#0e0b08', '#050403');
  g.save(); g.translate(CX, CY); g.rotate(-rot * .35);
  sunburst(g, 0, 0, { rays: 32, r0: 80, r1: 1300, mode: 'wedges', colorA: 'rgba(201,162,75,.09)' });
  sunburst(g, 0, 0, { rays: 64, r0: 470, r1: 1300, mode: 'lines', w: 1.2, alpha: .4 });
  g.restore();
  // a ring of eight gears turning against each other (mirrored overhead pattern)
  const lockK = ss(seg(t, HIT.lock, HIT.lock + .6));
  for (let i = 0; i < 8; i++) {
    const a = rot + i / 8 * TAU, d = 470 + 30 * Math.sin(u * 1.3);
    gear(CX + Math.cos(a) * d, CY + Math.sin(a) * d, 92, 12, (i % 2 ? -1 : 1) * u * 2.4 + i, { alpha: .9 });
  }
  gear(CX, CY, 220 * (1 - .3 * lockK), 24, -u * 1.8, { alpha: 1 - lockK * .6 });
  // the bean: three shudders (anticipation), then it shatters
  if (t < HIT.shatter) {
    const sh = [14.0, 14.17, 14.33].reduce((s, h, i) => s + (t >= h ? Math.exp(-(t - h) * 30) * (i + 1) : 0), 0);
    bean(CX + Math.sin(t * 90) * sh * 4, CY, 120, rot * .5 + sh * .05, BRONZE, { hot: .4 + .2 * sh });
  } else {
    const fly = eo(seg(t, HIT.shatter, HIT.shatter + .9)), gather = eio(seg(t, HIT.lock - .6, HIT.lock));
    g.save(); g.translate(CX, CY); g.rotate(rot);
    STAR.forEach((tri, i) => {
      const c = [(tri[0][0] + tri[1][0] + tri[2][0]) / 3, (tri[0][1] + tri[1][1] + tri[2][1]) / 3];
      const ca = Math.atan2(c[1], c[0]), d = lerp(20, 330 + 60 * hash(i), fly), spin = (hash(i * 3) - .5) * 8 * u;
      const sc = [Math.cos(ca) * d, Math.sin(ca) * d], cs = Math.cos(spin), sn = Math.sin(spin), k = .58;
      const P = tri.map(([x, y]) => {
        const lx = (x - c[0]) * k, ly = (y - c[1]) * k, scat = [sc[0] + lx * cs - ly * sn, sc[1] + lx * sn + ly * cs];
        return [lerp(scat[0], x, gather), lerp(scat[1], y, gather)];
      });
      airbrush(g, P, { base: i % 2 ? BRONZE : mix(BRONZE, '#c98a4a', .35), dir: -2.3 - rot, rim: 1.6, rimColor: '#ffd9a0' });
      gline(g, [...P, P[0]], { w: 2, color: '#e6b070' });
    });
    g.restore();
    if (lockK > 0) {
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, CX, CY, 700, '#ffcf7a', .45 * (1 - seg(t, HIT.lock, HIT.lock + 1.2))); g.restore();
      for (let k = 0; k < 8; k++) { const a = rot + k / 8 * TAU - Math.PI / 2; sparkle(g, CX + Math.cos(a) * 440, CY + Math.sin(a) * 440, 40 * (1 - seg(t, HIT.lock, HIT.lock + .9)) + 10, { rot: u }); }
      medallion(CX, CY, 90, '2', { fill: '#2a170c', alpha: lockK, lit: .5 });
    }
    sparks(CX, CY, HIT.shatter, t, { n: 16, r: 380, seed: 40, size: 34 });
  }
  // the star folds into a bronze disc for the match cut (19.5–20)
  vignette(g, 1920, 1080, .5);
}

// ---------------------------------------------------------------- 5. floor 1: the pour (20–24.5)
function cup(cx, top, w, h, level, { steam = 0, t = 0 } = {}) {
  const rx = w / 2, ry = w * .11;
  // saucer
  const sP = ellipsePts(cx, top + h + 8, rx * 1.6, ry * 1.5);
  airbrush(g, sP, { base: C.ivory, dark: '#9c8f74', dir: -Math.PI / 2, rim: 1.2 }); gline(g, sP, { w: 2, closed: true });
  // body: stepped deco cup, ivory porcelain, airbrushed
  const body = [[cx - rx, top], [cx + rx, top], [cx + rx * .86, top + h * .55], [cx + rx * .62, top + h * .86], [cx + rx * .5, top + h], [cx - rx * .5, top + h], [cx - rx * .62, top + h * .86], [cx - rx * .86, top + h * .55]];
  airbrush(g, body, { base: C.ivory, dark: '#8d7f63', light: '#fffaf0', dir: -2.6, rim: 0, closed: true });
  gline(g, [...body, body[0]], { w: 2.4 });
  gline(g, [[cx - rx * .86, top + h * .55], [cx + rx * .86, top + h * .55]], { w: 1.6 });
  chevrons(g, cx - rx * .7, cx + rx * .7, top + h * .64, { n: 8, h: h * .08, rows: 1, w: 1.2 });
  // the opening and the coffee inside, rising
  const op = ellipsePts(cx, top, rx, ry);
  g.save(); g.fillStyle = '#1a0f08'; g.fill(toPath(op, true)); g.restore();
  if (level > 0) {
    const lr = rx * (.72 + .28 * level), ly = top + (1 - level) * ry * .9;
    const cr = ellipsePts(cx, ly, lr, ry * (.6 + .4 * level));
    airbrush(g, cr, { base: BRONZE, light: '#e0a35a', radial: [cx - lr * .2, ly - 4, lr], rim: 0 });
    gline(g, cr, { w: 1.4, closed: true, color: '#e6b070' });
  }
  gline(g, op, { w: 2.6, closed: true, glow: .2 });
  if (steam > 0) for (let i = 0; i < 3; i++) {
    const P = []; for (let k = 0; k <= 24; k++) { const y = top - 10 - k * 16 * steam; P.push([cx + (i - 1) * 40 + Math.sin(k * .45 + t * 2.2 + i * 2) * 22 * (k / 24 + .2), y]); }
    gline(g, P, { w: 3, color: C.ivory, alpha: .55 * steam * (1 - i * .15) });
  }
}
function machineFace(cx, yTop, yBot, half, { lit = 0 } = {}) {
  const arch = stepArchPts(cx, yBot, half * 2, yBot - yTop, { steps: 4, crown: 'flat' });
  airbrush(g, arch, { base: '#1c150d', dark: '#070504', light: '#3a2c18', dir: -2.4, rim: 0, closed: true });
  gline(g, arch, { w: 3, double: 8, glow: lit * .4 });
  for (let i = -4; i <= 4; i++) if (i) rules(g, cx + i * half * .2, yTop + 260, cx + i * half * .2, yBot - 40, 1, 0, 1.4, { alpha: .6 });
}
function sceneBrew(t) {
  const u = t - SCENES.brew[0];
  const tilt = 380 * eio(seg(u, .3, 1.6));
  g.save(); g.translate(0, -tilt);
  sky('#0e0b08', '#050403', -200, 1400);
  sunburst(g, 960, 540, { rays: 40, r0: 200, r1: 1400, mode: 'both', w: 1.2, alpha: .4, colorA: 'rgba(201,162,75,.06)' });
  machineFace(960, -600, 760, 560);
  // group head: the round medallion (match from the star's disc), then the spouts
  medallion(960, 540, 140, '1', { fill: '#2a170c', lit: .3 + .3 * Math.exp(-u * 3) });
  const gh = [[820, 700], [1100, 700], [1060, 770], [900, 770]]; airbrush(g, gh, { base: '#5a4220', rim: 1.6, closed: true }); gline(g, [...gh, gh[0]], { w: 2.4 });
  for (const x of [930, 990]) { const sp = [[x - 12, 770], [x + 12, 770], [x + 6, 820], [x - 6, 820]]; airbrush(g, sp, { base: '#6a4e24', closed: true }); gline(g, [...sp, sp[0]], { w: 1.6 }); }
  // two streams: falling heads, then flowing highlights, then the tails
  const top = 1110, yS = 822;
  const head = clamp((t - HIT.pour) / .35), tail = clamp((t - 23.6) / .3);
  if (head > 0 && tail < 1) for (const x of [936, 984]) {
    const y0 = lerp(yS, top, ei(tail)), y1 = lerp(yS, top, ei(head));
    g.save(); g.lineCap = 'round';
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, mix(BRONZE, '#e0a35a', .5)); gr.addColorStop(1, BRONZE);
    g.strokeStyle = gr; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (x - 960) * .1, y1); g.stroke();
    g.setLineDash([18, 46]); g.lineDashOffset = -t * 520; g.strokeStyle = 'rgba(255,214,140,.85)'; g.lineWidth = 3; g.stroke(); g.restore();
  }
  const level = ss(seg(t, HIT.pour + .3, 23.9));
  cup(960, top, 320, 190, level, { steam: ss(seg(t, 22.8, 24.5)), t });
  g.restore();
  vignette(g, 1920, 1080, .45);
}

// ---------------------------------------------------------------- 6. the city wakes (24.5–30)
const TOWERS = (() => { const R = mulberry(7), o = []; let x = 560;
  while (x > -100) { const w = 70 + R() * 90, h = 160 + R() * 320; o.push({ x: x - w / 2, w, h, steps: 1 + Math.floor(R() * 3), seed: R() * 99, col: R() < .5 ? PLUM : EMD }); x -= w * (.75 + R() * .4); }
  return o; })();
function tower(cx, base, w, h, steps, col, lightK, seed) {
  const P = [[cx - w / 2, base]]; let x = cx - w / 2, y = base - h * .62;
  P.push([x, y]); for (let i = 0; i < steps; i++) { x += w * .12; P.push([x, y]); y -= h * .38 / steps; P.push([x, y]); }
  const R = []; for (let i = P.length - 1; i >= 0; i--) R.push([2 * cx - P[i][0], P[i][1]]);
  const pts = [...P, ...R];
  airbrush(g, pts, { base: col, dark: mix(col, '#000', .7), light: mix(col, '#f3c77a', .25), dir: -2.3, rim: 1.4, closed: true });
  gline(g, pts, { w: 1.6, sheen: .5 });
  // windows wake one by one
  const cols = Math.max(2, Math.floor(w / 22)), rows = Math.floor(h * .55 / 26);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const on = hash(seed + r * 13.1 + c * 7.7) < lightK; if (!on) continue;
    g.fillStyle = 'rgba(255,214,140,.85)'; g.fillRect(cx - w / 2 + 8 + c * ((w - 16) / cols), base - 20 - r * 26, (w - 16) / cols - 6, 12);
  }
}
let SIGN = null;
function sceneCity(t) {
  const u = t - SCENES.city[0];
  const k = eio(seg(u, 0, 2.0)), z = 1 / lerp(1 / 3.9, 1, k), fy = lerp(829, 540, k) - 40 * ss(seg(u, 1.9, 5.5));
  const dawn = ss(seg(u, 0, 4.5));
  g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-960, -fy);
  sky(mix('#0d0b09', '#2a1d18', dawn), mix('#123a2e', '#f3c77a', dawn * .85), -300, 930);
  // the sun rises behind the tower: the opening's sunburst returns
  const rise = ss(seg(u, .6, 5.0));
  glow(g, 960, 930, 1100, SKY, .25 + .35 * rise);
  sunburst(g, 960, 930, { rays: 56, r0: 140, r1: 300 + 1500 * rise, mode: 'wedges', colorA: 'rgba(243,199,122,.10)' });
  sunburst(g, 960, 930, { rays: 56, r0: 160, r1: 280 + 1300 * rise, mode: 'lines', w: 1.6, alpha: .7 });
  const sr = 160, sy = 930 + 40 - 120 * rise;
  g.save(); g.beginPath(); g.rect(-400, -400, 2800, 1330); g.clip(); g.beginPath(); g.arc(960, sy, sr, 0, TAU); g.fillStyle = goldGrad(g, 800, sy - sr, 1120, sy + sr, { sheen: .55 }); g.fill(); g.restore();
  // the skyline, mirrored on the axis
  const lightK = .15 + .75 * ss(seg(u, .8, 4.5));
  for (const T of TOWERS) { tower(T.x + T.w / 2, 930, T.w, T.h, T.steps, T.col, lightK, T.seed); tower(1920 - T.x - T.w / 2, 930, T.w, T.h, T.steps, T.col, lightK, T.seed + 50); }
  // the Coffee Tower: a stepped skyscraper that is also the espresso machine
  const TW = 460, base = 930;
  const shaft = stepArchPts(960, base, TW, 760, { steps: 4, crown: 'point' });
  airbrush(g, shaft, { base: '#2a1f14', dark: '#080604', light: '#6a5030', dir: -2.3, rim: 2, closed: true });
  gline(g, shaft, { w: 2.6, double: 6, sheen: lerp(-.2, 1.2, seg(t, HIT.final - .4, HIT.final + .8)), glow: .3 });
  for (let i = -3; i <= 3; i++) rules(g, 960 + i * 34, 380, 960 + i * 34, 800, 1, 0, 1.2, { alpha: .55 });
  fanCrown(960, 300, 70);
  // the machine at its foot: group head, spouts, the cup
  medallion(960, 818, 22, '1', { fill: '#2a170c' });
  const gh = [[925, 844], [995, 844], [985, 860], [935, 860]]; airbrush(g, gh, { base: '#5a4220', closed: true }); gline(g, [...gh, gh[0]], { w: 1.2 });
  g.fillStyle = '#0a0806'; g.fillRect(-400, 930, 2800, 800);
  rules(g, -400, 932, 2320, 932, 3, 5, 1.4);
  cup(960, 930 - 48 - 4, 82, 48, 1, { steam: 1 * (1 - .2 * k), t });
  // steam climbs the tower face to the crown
  for (let i = 0; i < 2; i++) {
    const P = []; const len = ss(seg(u, .4, 3.6));
    for (let j = 0; j <= 40; j++) { const f = j / 40; if (f > len) break; P.push([960 + (i ? 1 : -1) * Math.sin(f * 4 + t * 1.2) * 24 * f, 860 - f * 520]); }
    if (P.length > 1) gline(g, P, { w: 3, color: C.ivory, alpha: .35 });
  }
  // KOPI in bulbs across the tower: one letter per beat
  if (!SIGN) SIGN = buildSign('KOPI', { font: 'Limelight', size: 190, spacing: 15, track: .08 });
  const sx = 960 - SIGN.w * .5, syy = 430;
  drawSign(g, SIGN, sx, syy, 1, { lit: litSequence(t, HIT.bulbs, { chaseFrom: HIT.chase, chaseSpeed: 16 }) });
  g.restore();
  for (let i = 0; i < 6; i++) if (t > HIT.final) sparkle(g, 960 + (hash(i) - .5) * 900, 200 + hash(i + 9) * 500, 18 * (1 - seg(t, HIT.final + i * .1, HIT.final + .8 + i * .1)), { rot: t });
  vignette(g, 1920, 1080, .4);
  return { x0: (sx - 960) * z + 960, y0: (syy - fy) * z + 540, x1: (sx + SIGN.w - 960) * z + 960, y1: (syy + SIGN.h - fy) * z + 540 };
}
function fanCrown(cx, y, r) {
  sunburst(g, cx, y, { rays: 15, r0: 8, r1: r, a0: Math.PI, a1: TAU, mode: 'lines', w: 2, alpha: .9 });
  gline(g, arcPts(cx, y, r, Math.PI, TAU, 30), { w: 2 });
  gline(g, [[cx, y - r], [cx, y - r - 90]], { w: 3, glow: .5 });
  sparkle(g, cx, y - r - 96, 16, {});
}

// ---------------------------------------------------------------- master
let kopiBox = null;
function render(t) {
  g.setTransform(W / 1920, 0, 0, H / 1080, 0, 0);
  g.clearRect(0, 0, 1920, 1080);
  kopiBox = null;
  const S = SCENES;
  if (t < S.roast[0]) sceneDawn(t);
  else if (t < S.dial[0]) sceneRoast(t);
  else if (t < S.mill[0]) sceneDial(t);
  else if (t < S.brew[0]) sceneMill(t);
  else if (t < S.city[0]) sceneBrew(t);
  else kopiBox = sceneCity(t);
  // threshold doors: roast → dial → mill
  if (t > 11.55 && t < 12.4) doors(t < 12 ? seg(t, 11.55, 12) : 1 - seg(t, 12, 12.4));
  if (t > 13.15 && t < 13.9) doors(t < 13.5 ? seg(t, 13.15, 13.5) : 1 - seg(t, 13.5, 13.9));
  // mill → brew: the star folds into the medallion disc (shape match)
  if (t > 19.55 && t < 20) { const k = ss(seg(t, 19.55, 20)); g.save(); g.globalAlpha = k; g.fillStyle = '#0a0806'; g.fillRect(0, 0, 1920, 1080); g.restore(); medallion(960, 540, lerp(90, 140, k), k > .5 ? '1' : '2', { fill: '#2a170c', alpha: 1 }); }
  // fade in from lacquer black, final hold
  if (t < .35) { g.fillStyle = `rgba(6,5,4,${1 - t / .35})`; g.fillRect(0, 0, 1920, 1080); }
  if (t > DUR - .6) { g.fillStyle = `rgba(6,5,4,${seg(t, DUR - .6, DUR)})`; g.fillRect(0, 0, 1920, 1080); }
  if (!NOSUB) for (const s of SUBS) if (t >= s.t0 && t <= s.t1) subtitleCard(g, s.text, { p: seg(t, s.t0, s.t0 + .45), out: seg(t, s.t1 - .35, s.t1), cy: 1000, size: 40 });
}

window.DUR = DUR;
window.EV = events();
window.render = render;
window.TEXTS = t => {
  render(t);
  if (!kopiBox || t < HIT.bulbs[0]) return [];
  const sx = W / 1920, sy = H / 1080;
  return [{ id: 'kopi', text: 'KOPI', x0: kopiBox.x0 * sx, y0: kopiBox.y0 * sy, x1: kopiBox.x1 * sx, y1: kopiBox.y1 * sy }];
};
render(0);
window.READY = true;
