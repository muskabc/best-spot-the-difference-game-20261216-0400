// paint.js — shared drawing helpers for the Mirrorvale scene painters.
// Every scene is painted twice from the same code: once plain (picture A) and
// once with a set of "difference" flags switched on (picture B). A seeded RNG
// keeps the incidental detail (stars, stones, leaves) identical in both.

export const W = 600;
export const H = 560;

/** Deterministic RNG (mulberry32) so both twins share every speck. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = (r, arr) => arr[Math.floor(r() * arr.length) % arr.length];
export const lerp = (a, b, t) => a + (b - a) * t;

export function sky(ctx, stops, y1 = H) {
  const g = ctx.createLinearGradient(0, 0, 0, y1);
  for (const [t, c] of stops) g.addColorStop(t, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, y1);
}

export function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ring(ctx, x, y, r, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function rrect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function poly(ctx, pts, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** A soft radial glow, for lamps, moons and windows. */
export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Four-point sparkle star. */
export function sparkle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

export function starField(ctx, r, n, yMax, color = 'rgba(255,246,220,') {
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * yMax, s = 0.7 + r() * 1.7;
    disc(ctx, x, y, s, `${color}${0.35 + r() * 0.6})`);
    if (r() > 0.93) sparkle(ctx, x, y, 6 + r() * 5, `${color}0.8)`);
  }
}

export function cloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[0, 0, 26], [-30, 6, 19], [30, 7, 20], [-12, -10, 18], [14, -8, 16]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.62 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Layered pine tree with a trunk and snow/dust tips. */
export function pine(ctx, x, y, s, dark, light) {
  rect(ctx, x - 3 * s, y - 14 * s, 6 * s, 16 * s, '#4a3220');
  for (let i = 0; i < 3; i++) {
    const wdt = (34 - i * 8) * s, top = y - (78 - i * 24) * s, base = y - (34 - i * 20) * s;
    poly(ctx, [[x - wdt / 2, base], [x + wdt / 2, base], [x, top]], i % 2 ? light : dark);
  }
}

export function roundTree(ctx, x, y, s, trunk, leafA, leafB, r) {
  rect(ctx, x - 4 * s, y - 34 * s, 8 * s, 36 * s, trunk);
  line(ctx, x, y - 30 * s, x - 20 * s, y - 52 * s, trunk, 5 * s);
  line(ctx, x, y - 32 * s, x + 18 * s, y - 56 * s, trunk, 5 * s);
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, d = r() * 26 * s;
    disc(ctx, x + Math.cos(a) * d, y - 66 * s + Math.sin(a) * d * 0.8, (17 + r() * 12) * s, i % 2 ? leafA : leafB);
  }
}

/** Little house: walls, roof, door, lit windows. Returns window centres. */
export function house(ctx, x, y, w, h, wall, roof, lit = '#ffd97a') {
  rect(ctx, x, y - h, w, h, wall);
  poly(ctx, [[x - 6, y - h], [x + w + 6, y - h], [x + w / 2, y - h - w * 0.42]], roof);
  rrect(ctx, x + w / 2 - 8, y - 30, 16, 30, 7, '#3a2617');
  disc(ctx, x + w / 2 + 4, y - 15, 2, '#e8b34b');
  const wins = [];
  for (const fx of [0.22, 0.78]) {
    const wx = x + w * fx - 8, wy = y - h + 14;
    rrect(ctx, wx, wy, 16, 18, 3, lit);
    line(ctx, wx + 8, wy, wx + 8, wy + 18, 'rgba(90,55,20,.55)', 2);
    line(ctx, wx, wy + 9, wx + 16, wy + 9, 'rgba(90,55,20,.55)', 2);
    wins.push([wx + 8, wy + 9]);
  }
  return wins;
}

/** Street lamp with a warm halo. */
export function lamp(ctx, x, y, s = 1, bulb = '#ffe3a1') {
  line(ctx, x, y, x, y - 64 * s, '#241a12', 5 * s);
  line(ctx, x, y - 64 * s, x + 16 * s, y - 70 * s, '#241a12', 4 * s);
  glow(ctx, x + 18 * s, y - 66 * s, 34 * s, 'rgba(255,205,110,.4)');
  disc(ctx, x + 18 * s, y - 66 * s, 7 * s, bulb);
  poly(ctx, [[x + 8 * s, y - 72 * s], [x + 28 * s, y - 72 * s], [x + 18 * s, y - 82 * s]], '#241a12');
}

/** Simple bird silhouette (two arcs). */
export function bird(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

/** Flower: stem, petals, centre. */
export function flower(ctx, x, y, s, petal, centre = '#ffd97a') {
  line(ctx, x, y, x, y - 16 * s, '#3f7a3a', 2.4 * s);
  ellipse(ctx, x - 5 * s, y - 7 * s, 5 * s, 2.4 * s, '#4c8a44', -0.6);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    disc(ctx, x + Math.cos(a) * 6 * s, y - 19 * s + Math.sin(a) * 6 * s, 5 * s, petal);
  }
  disc(ctx, x, y - 19 * s, 3.6 * s, centre);
}

/** Grass tufts / ground speckle in a band. */
export function speckle(ctx, r, n, y0, y1, colors, size = 2.2) {
  for (let i = 0; i < n; i++) {
    disc(ctx, r() * W, y0 + r() * (y1 - y0), 0.8 + r() * size, pick(r, colors));
  }
}

/** Wavy horizontal band (water, dunes, hedges) filled to the bottom. */
export function waveBand(ctx, y, amp, color, r, phase = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, y);
  for (let x = 0; x <= W; x += 24) {
    ctx.lineTo(x, y + Math.sin(x / 61 + phase) * amp + (r() - 0.5) * amp * 0.7);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
}

/** Vignette + paper grain to finish a scene. */
export function finish(ctx, r) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10,6,4,.34)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) {
    disc(ctx, r() * W, r() * H, 0.7, `rgba(255,240,210,${0.03 + r() * 0.05})`);
  }
  ctx.strokeStyle = 'rgba(20,12,6,.5)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);
}
