// scenes-b.js — the last three twin scenes: night market, desert observatory,
// coral reef. Same contract as scenes-a.js: paint(ctx, diffSet), diff targets
// listed beside each painter in 600×560 scene coordinates.

import {
  W, H, rng, sky, disc, ring, ellipse, rect, rrect, poly, line, glow, sparkle,
  starField, cloud, pine, house, lamp, bird, flower, speckle, waveBand,
  finish, pick,
} from './paint.js';

/* ------------------------------------------------------------------ */
/* 4. The Night Market                                                 */
/* ------------------------------------------------------------------ */

function paintMarket(ctx, d) {
  const r = rng(3092);
  sky(ctx, [[0, '#160f2e'], [0.5, '#33204d'], [0.8, '#5e2a4d']], 340);
  starField(ctx, r, 110, 210);
  glow(ctx, 72, 66, 58, 'rgba(255,240,200,.35)');
  disc(ctx, 72, 66, 24, '#fdf3d0');
  disc(ctx, 84, 58, 20, '#1e1438');
  // rooftops silhouette
  poly(ctx, [[0, 330], [0, 210], [70, 168], [150, 210], [150, 330]], '#241638');
  poly(ctx, [[430, 330], [430, 196], [512, 150], [600, 200], [600, 330]], '#241638');
  poly(ctx, [[150, 330], [190, 238], [410, 238], [450, 330]], '#2c1c42');
  for (let i = 0; i < 16; i++) {
    const x = 18 + r() * 564, y = 196 + r() * 108;
    rrect(ctx, x, y, 13, 17, 2, r() > 0.35 ? 'rgba(255,205,110,.85)' : 'rgba(90,70,120,.7)');
  }
  // strings of lanterns across the street
  const lanternRow = (y0, sag, n, phase) => {
    ctx.strokeStyle = 'rgba(20,12,30,.9)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W + 6, y0 - 14); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const x = -6 + t * (W + 12);
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 14);
      const colors = ['#ff7a5c', '#ffd97a', '#ff5a7a', '#4fd1c5', '#ffb37a'];
      let color = colors[(i + phase) % colors.length];
      if (phase === 0 && i === 5 && d.has('lantern')) color = '#8affd1';
      glow(ctx, x, y + 17, 26, 'rgba(255,190,100,.32)');
      ellipse(ctx, x, y + 17, 12, 14, color);
      line(ctx, x - 12, y + 17, x + 12, y + 17, 'rgba(90,40,20,.45)', 1.6);
      rect(ctx, x - 5, y + 1, 10, 4, '#8a5a2e');
      line(ctx, x, y + 31, x, y + 40, '#e8b34b', 2.4);
    }
  };
  lanternRow(96, 34, 9, 0);
  lanternRow(168, 28, 11, 2);
  // market stalls
  const stall = (x, y, w, awningA, awningB, goods) => {
    rect(ctx, x, y - 74, 7, 74, '#4a3220');
    rect(ctx, x + w - 7, y - 74, 7, 74, '#4a3220');
    // striped awning
    for (let i = 0; i < 7; i++) {
      const ax = x - 10 + (w + 20) * (i / 7);
      poly(ctx, [[ax, y - 104], [ax + (w + 20) / 7, y - 104],
        [ax + (w + 20) / 7 + 4, y - 72], [ax - 4, y - 72]], i % 2 ? awningA : awningB);
    }
    for (let i = 0; i < 7; i++) disc(ctx, x - 6 + (w + 12) * (i / 6), y - 70, 8, i % 2 ? awningA : awningB);
    // counter + goods
    rect(ctx, x - 4, y - 38, w + 8, 38, '#6e4a2c');
    rect(ctx, x - 4, y - 44, w + 8, 8, '#8a6238');
    goods(x, y);
    glow(ctx, x + w / 2, y - 58, 56, 'rgba(255,205,110,.3)');
    disc(ctx, x + w / 2, y - 64, 6, '#ffe3a1');
  };
  const fruitPile = (cx, cy, color, n = 7) => {
    for (let i = 0; i < n; i++) {
      const row = i < 4 ? 0 : 1;
      disc(ctx, cx + (i % 4 - 1.5) * 15 + row * 7, cy - row * 12, 8.4, color);
      disc(ctx, cx + (i % 4 - 1.5) * 15 + row * 7 - 2.6, cy - row * 12 - 3, 2.4, 'rgba(255,255,255,.55)');
    }
  };
  // left stall: fruit — oranges become green apples in B
  stall(34, 478, 168, '#c9403d', '#f6ecd8', (x, y) => {
    fruitPile(x + 42, y - 52, '#e84a4a');
    fruitPile(x + 96, y - 52, d.has('fruit') ? '#7ac74f' : '#f28c34');
    fruitPile(x + 146, y - 52, '#8a4a9e');
    rrect(ctx, x + 16, y - 30, 40, 22, 3, '#54371f');
    rrect(ctx, x + 70, y - 30, 40, 22, 3, '#54371f');
    rrect(ctx, x + 122, y - 30, 40, 22, 3, '#54371f');
  });
  // centre stall: fabrics — a bolt changes colour in B
  stall(224, 492, 156, '#1f8a80', '#f6ecd8', (x, y) => {
    const bolts = ['#e85a7a', '#f2b234', d.has('fabric') ? '#4fd1c5' : '#7a4a9e', '#4a7ac9'];
    bolts.forEach((c, i) => {
      rrect(ctx, x + 18 + i * 34, y - 96, 24, 52, 5, c);
      line(ctx, x + 18 + i * 34, y - 70, x + 42 + i * 34, y - 70, 'rgba(255,255,255,.4)', 3);
    });
    for (let i = 0; i < 5; i++) disc(ctx, x + 26 + i * 28, y - 52, 9, pick(r, ['#ffd97a', '#ff9db0', '#a8e8df']));
  });
  // right stall: pottery & lamps — big vase missing in B
  stall(404, 478, 164, '#7a4a9e', '#f6ecd8', (x, y) => {
    const vase = (vx, vy, s, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(vx - 6 * s, vy - 34 * s);
      ctx.quadraticCurveTo(vx - 15 * s, vy - 18 * s, vx - 11 * s, vy);
      ctx.lineTo(vx + 11 * s, vy);
      ctx.quadraticCurveTo(vx + 15 * s, vy - 18 * s, vx + 6 * s, vy - 34 * s);
      ctx.closePath(); ctx.fill();
      rect(ctx, vx - 7 * s, vy - 38 * s, 14 * s, 5 * s, color);
      line(ctx, vx - 11 * s, vy - 14 * s, vx + 11 * s, vy - 14 * s, 'rgba(255,255,255,.5)', 2.4 * s);
    };
    if (!d.has('vase')) vase(x + 40, y - 44, 1.25, '#2e7fa8');
    vase(x + 88, y - 44, 0.95, '#c96a3a');
    vase(x + 128, y - 44, 1.1, '#3a9e7a');
    for (let i = 0; i < 4; i++) {
      disc(ctx, x + 30 + i * 36, y - 22, 10, '#e8b34b');
      glow(ctx, x + 30 + i * 36, y - 22, 18, 'rgba(255,205,110,.4)');
    }
  });
  // hanging sign — moon in A, star in B
  line(ctx, 300, 238, 300, 262, '#241638', 4);
  rrect(ctx, 258, 262, 84, 46, 8, '#3a2340');
  ctx.strokeStyle = '#e8b34b'; ctx.lineWidth = 2.6;
  ctx.strokeRect(264, 268, 72, 34);
  if (d.has('sign')) sparkle(ctx, 300, 285, 15, '#ffd97a');
  else { disc(ctx, 300, 285, 13, '#ffd97a'); disc(ctx, 307, 280, 11, '#3a2340'); }
  // street + puddle reflections
  rect(ctx, 0, 478, W, H - 478, '#2c1c38');
  for (let i = 0; i < 26; i++) {
    ellipse(ctx, r() * W, 492 + r() * 56, 16 + r() * 40, 3.4, `rgba(255,${170 + Math.floor(r() * 60)},120,${0.1 + r() * 0.22})`);
  }
  for (let x = 0; x < W; x += 46) line(ctx, x, 484, x + 26, H, 'rgba(140,100,170,.22)', 3);
  // cat on a crate / dog in B? — a small dog appears in B
  rrect(ctx, 196, 510, 44, 36, 3, '#6e4a2c');
  line(ctx, 196, 510, 240, 546, '#54371f', 3); line(ctx, 240, 510, 196, 546, '#54371f', 3);
  if (d.has('dog')) {
    const dx = 218, dy = 510;
    ellipse(ctx, dx, dy - 14, 17, 10, '#c98a4b');
    disc(ctx, dx + 17, dy - 24, 9, '#d69c5c');
    ellipse(ctx, dx + 12, dy - 28, 4.4, 8, '#8a5a2e', 0.4);
    disc(ctx, dx + 20, dy - 25, 1.8, '#241638');
    ellipse(ctx, dx + 25, dy - 20, 5, 3.6, '#d69c5c');
    line(ctx, dx - 16, dy - 18, dx - 26, dy - 30, '#c98a4b', 4.4);
    for (const lx of [-11, -4, 8, 14]) line(ctx, dx + lx, dy - 6, dx + lx, dy + 2, '#b57a3e', 4);
    rrect(ctx, dx + 8, dy - 20, 13, 5, 2.4, '#c9403d');
  }
  // paper umbrella leaning by the fabric stall — opens in B
  if (d.has('umbrella')) {
    poly(ctx, [[186, 428], [240, 428], [213, 392]], '#e85a7a');
    poly(ctx, [[200, 428], [226, 428], [213, 392]], '#f6ecd8');
    line(ctx, 213, 428, 213, 478, '#7a5a38', 4);
  } else {
    poly(ctx, [[207, 478], [219, 478], [213, 400]], '#c94a6a');
    line(ctx, 213, 478, 213, 492, '#7a5a38', 4);
  }
  finish(ctx, r);
}

/* ------------------------------------------------------------------ */
/* 5. The Desert Observatory                                           */
/* ------------------------------------------------------------------ */

function paintDesert(ctx, d) {
  const r = rng(6613);
  sky(ctx, [[0, '#120e33'], [0.42, '#2c2358'], [0.68, '#6e3a63'], [0.84, '#c96a4d']], 400);
  starField(ctx, r, 190, 300);
  // milky way band
  for (let i = 0; i < 130; i++) {
    const t = r(), x = 60 + t * 470, y = 300 - t * 250 + (r() - 0.5) * 64;
    disc(ctx, x, y, 0.8 + r() * 1.8, `rgba(220,228,255,${0.25 + r() * 0.55})`);
  }
  glow(ctx, 510, 92, 70, 'rgba(255,240,200,.35)');
  disc(ctx, 510, 92, 28, '#fdf3d0');
  disc(ctx, 500, 84, 5.6, '#e8d9ae'); disc(ctx, 520, 102, 4, '#e8d9ae');
  // ringed planet — rings vanish in B
  glow(ctx, 128, 108, 52, 'rgba(255,205,160,.3)');
  disc(ctx, 128, 108, 21, '#e8a87a');
  ellipse(ctx, 128, 102, 21, 6, '#d18a5c');
  ellipse(ctx, 128, 114, 19, 5, '#f2c49b');
  if (!d.has('rings')) {
    ctx.strokeStyle = 'rgba(244,220,180,.9)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(128, 108, 42, 12, -0.32, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,160,120,.7)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(128, 108, 52, 15, -0.32, 0, Math.PI * 2); ctx.stroke();
    disc(ctx, 128, 108, 21, '#e8a87a');
    ellipse(ctx, 128, 102, 21, 6, '#d18a5c');
    ellipse(ctx, 128, 114, 19, 5, '#f2c49b');
  }
  // shooting star — only in B
  if (d.has('meteor')) {
    const grad = ctx.createLinearGradient(392, 66, 300, 128);
    grad.addColorStop(0, 'rgba(255,255,240,.95)'); grad.addColorStop(1, 'rgba(255,255,240,0)');
    ctx.strokeStyle = grad; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(392, 66); ctx.lineTo(300, 128); ctx.stroke();
    sparkle(ctx, 394, 64, 11, '#fffbe8');
  }
  // mesas
  poly(ctx, [[-10, 420], [30, 322], [150, 322], [196, 420]], '#5e3348');
  poly(ctx, [[30, 322], [150, 322], [158, 344], [22, 344]], '#7a4258');
  poly(ctx, [[452, 420], [492, 338], [574, 338], [610, 420]], '#55304a');
  poly(ctx, [[492, 338], [574, 338], [580, 356], [486, 356]], '#6e3a55');
  // dunes
  waveBand(ctx, 404, 20, '#a85f45', r, 1.9);
  waveBand(ctx, 462, 18, '#c47a52', r, 5.2);
  waveBand(ctx, 516, 12, '#d9905f', r, 0.4);
  for (let i = 0; i < 60; i++) {
    const x = r() * W, y = 430 + r() * 116;
    line(ctx, x, y, x + 14 + r() * 26, y - 2, 'rgba(120,60,40,.3)', 2.2);
  }
  // observatory dome + telescope
  const ox = 300, oy = 452;
  rect(ctx, ox - 86, oy - 66, 172, 66, '#e8ddc9');
  rect(ctx, ox - 86, oy - 66, 172, 10, '#c9b896');
  for (const fx of [-58, 0, 58]) {
    rrect(ctx, ox + fx - 11, oy - 46, 22, 26, 9, '#ffd97a');
    glow(ctx, ox + fx, oy - 33, 26, 'rgba(255,205,110,.35)');
  }
  rrect(ctx, ox - 13, oy - 34, 26, 34, 12, '#6e4a2c');
  ctx.fillStyle = '#b8c4cc';
  ctx.beginPath(); ctx.arc(ox, oy - 66, 84, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,110,125,.65)'; ctx.lineWidth = 2.6;
  for (const rr of [34, 60]) { ctx.beginPath(); ctx.arc(ox, oy - 66, rr, Math.PI, 0); ctx.stroke(); }
  // dome slit + telescope tube (points left in B)
  const dir = d.has('scope') ? -1 : 1;
  poly(ctx, [[ox + dir * 6, oy - 150], [ox + dir * 34, oy - 138], [ox + dir * 30, oy - 66], [ox + dir * 2, oy - 66]], '#2c2358');
  ctx.save();
  ctx.translate(ox + dir * 16, oy - 112);
  ctx.rotate(dir * -0.62);
  rrect(ctx, -13, -64, 26, 84, 9, '#d8dee2');
  rrect(ctx, -16, -72, 32, 16, 6, '#8a97a8');
  rect(ctx, -13, -30, 26, 9, '#c9403d');
  ctx.restore();
  disc(ctx, ox + dir * 16, oy - 112, 9, '#6e7a88');
  // camp: tent, fire, crates
  const tx = 104, ty = 506;
  poly(ctx, [[tx - 56, ty], [tx + 56, ty], [tx, ty - 66]], d.has('tent') ? '#2e8f86' : '#e07a3a');
  poly(ctx, [[tx - 56, ty], [tx, ty], [tx, ty - 66]], 'rgba(0,0,0,.14)');
  poly(ctx, [[tx - 17, ty], [tx + 17, ty], [tx, ty - 42]], '#3a2418');
  glow(ctx, tx, ty - 14, 30, 'rgba(255,205,110,.45)');
  line(ctx, tx, ty - 66, tx, ty - 84, '#6e4a2c', 3);
  poly(ctx, [[tx, ty - 84], [tx + 22, ty - 78], [tx, ty - 71]], '#ffd97a');
  // campfire — flames turn blue in B
  const cxp = 478, cyp = 512;
  ellipse(ctx, cxp, cyp + 8, 34, 9, 'rgba(90,45,30,.55)');
  line(ctx, cxp - 22, cyp + 6, cxp + 20, cyp - 4, '#6e4a2c', 7);
  line(ctx, cxp + 22, cyp + 6, cxp - 20, cyp - 4, '#7d5636', 7);
  const flame = d.has('fire') ? ['#3a9ee8', '#7ac7ff', '#d8f2ff'] : ['#e85a2e', '#f28c34', '#ffd97a'];
  glow(ctx, cxp, cyp - 22, 52, d.has('fire') ? 'rgba(90,180,255,.4)' : 'rgba(255,160,80,.45)');
  poly(ctx, [[cxp - 17, cyp], [cxp, cyp - 48], [cxp + 17, cyp]], flame[0]);
  poly(ctx, [[cxp - 11, cyp], [cxp + 2, cyp - 36], [cxp + 12, cyp]], flame[1]);
  poly(ctx, [[cxp - 6, cyp], [cxp + 1, cyp - 22], [cxp + 7, cyp]], flame[2]);
  for (let i = 0; i < 9; i++) disc(ctx, cxp + (r() - 0.5) * 30, cyp - 34 - r() * 30, 2, flame[1]);
  // cacti — the tall one grows a flower in B
  const cactus = (x, y, s, bloom) => {
    rrect(ctx, x - 11 * s, y - 88 * s, 22 * s, 88 * s, 11 * s, '#3a7a52');
    rrect(ctx, x - 34 * s, y - 62 * s, 14 * s, 34 * s, 7 * s, '#3a7a52');
    rect(ctx, x - 34 * s, y - 40 * s, 26 * s, 12 * s, '#3a7a52');
    rrect(ctx, x + 20 * s, y - 74 * s, 14 * s, 38 * s, 7 * s, '#35704c');
    rect(ctx, x + 8 * s, y - 48 * s, 26 * s, 12 * s, '#35704c');
    for (let i = 0; i < 7; i++) disc(ctx, x + (r() - 0.5) * 14 * s, y - 12 * s - r() * 66 * s, 1.7 * s, 'rgba(230,255,230,.75)');
    if (bloom) flower(ctx, x, y - 84 * s, 1.15 * s, '#ff7a9d');
  };
  cactus(52, 478, 1, d.has('cactus'));
  cactus(552, 470, 0.78, false);
  cactus(196, 530, 0.55, false);
  // rover / cart with a dish
  const rx = 392, ry = 522;
  rrect(ctx, rx - 34, ry - 30, 68, 24, 6, '#c9b896');
  rect(ctx, rx - 34, ry - 30, 68, 8, '#a89270');
  disc(ctx, rx - 20, ry, 12, '#4a3a2c'); disc(ctx, rx + 20, ry, 12, '#4a3a2c');
  disc(ctx, rx - 20, ry, 5, '#c9b896'); disc(ctx, rx + 20, ry, 5, '#c9b896');
  line(ctx, rx + 10, ry - 30, rx + 24, ry - 58, '#8a97a8', 4);
  ctx.fillStyle = '#e8eef2';
  ctx.beginPath(); ctx.ellipse(rx + 30, ry - 64, 21, 9, -0.7, 0, Math.PI * 2); ctx.fill();
  disc(ctx, rx - 16, ry - 40, 5, '#ff5a5a');
  glow(ctx, rx - 16, ry - 40, 16, 'rgba(255,90,90,.5)');
  speckle(ctx, r, 90, 470, 556, ['rgba(255,230,200,.5)', 'rgba(140,80,50,.5)'], 1.7);
  finish(ctx, r);
}

/* ------------------------------------------------------------------ */
/* 6. The Coral Reef                                                   */
/* ------------------------------------------------------------------ */

function paintReef(ctx, d) {
  const r = rng(2049);
  const water = ctx.createLinearGradient(0, 0, 0, H);
  water.addColorStop(0, '#3aa8c9'); water.addColorStop(0.45, '#1f7fa8');
  water.addColorStop(1, '#0e4a72');
  ctx.fillStyle = water; ctx.fillRect(0, 0, W, H);
  // sun rays from the surface
  for (let i = 0; i < 7; i++) {
    const x = 30 + i * 88;
    poly(ctx, [[x, 0], [x + 34, 0], [x + 96, 420], [x + 30, 420]], 'rgba(255,250,210,.07)');
  }
  for (let x = 0; x < W; x += 26) ellipse(ctx, x + 13, 4, 17, 6, 'rgba(255,255,255,.5)');
  // distant reef silhouettes
  waveBand(ctx, 392, 26, 'rgba(18,84,110,.8)', r, 2.2);
  // sandy floor
  waveBand(ctx, 492, 14, '#e0c491', r, 4.6);
  speckle(ctx, r, 130, 500, 556, ['rgba(255,240,210,.7)', 'rgba(180,140,90,.6)', 'rgba(255,180,160,.5)'], 1.9);
  // corals
  const branchCoral = (x, y, s, color) => {
    ctx.strokeStyle = color; ctx.lineCap = 'round';
    const branch = (bx, by, len, ang, wdt, depth) => {
      if (depth === 0 || len < 7) { disc(ctx, bx, by, wdt * 0.75, color); return; }
      const nx = bx + Math.cos(ang) * len, ny = by + Math.sin(ang) * len;
      ctx.lineWidth = wdt;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(nx, ny); ctx.stroke();
      branch(nx, ny, len * 0.74, ang - 0.42, wdt * 0.72, depth - 1);
      branch(nx, ny, len * 0.74, ang + 0.38, wdt * 0.72, depth - 1);
    };
    branch(x, y, 34 * s, -Math.PI / 2, 11 * s, 4);
  };
  branchCoral(74, 520, 1.15, '#ff7a6e');
  branchCoral(528, 526, 1.3, '#ff9d5c');
  branchCoral(300, 540, 0.8, '#e85a8a');
  // brain coral + fan coral
  disc(ctx, 168, 522, 34, '#c98ad4');
  ctx.strokeStyle = 'rgba(120,60,140,.65)'; ctx.lineWidth = 3;
  for (const rr of [10, 19, 28]) { ctx.beginPath(); ctx.arc(168, 522, rr, Math.PI * 0.9, Math.PI * 2.05); ctx.stroke(); }
  const fan = (x, y, s, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 44 * s, y - 62 * s, x - 8 * s, y - 84 * s);
    ctx.quadraticCurveTo(x + 30 * s, y - 70 * s, x + 34 * s, y - 26 * s);
    ctx.quadraticCurveTo(x + 16 * s, y - 4 * s, x, y);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (i - 2.5) * 12 * s, y - 44 * s, x + (i - 2.5) * 13 * s, y - 74 * s);
      ctx.stroke();
    }
  };
  fan(438, 534, 1, 'rgba(255,122,157,.85)');
  fan(128, 540, 0.72, 'rgba(150,110,230,.8)');
  // anemone + clownfish (fish turns blue in B)
  const ax = 238, ay = 516;
  for (let i = 0; i < 15; i++) {
    const a = -Math.PI / 2 + (i - 7) * 0.21;
    ctx.strokeStyle = i % 2 ? '#ff9db0' : '#ff7a9d'; ctx.lineWidth = 5.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(ax + Math.cos(a) * 22, ay + Math.sin(a) * 22,
      ax + Math.cos(a) * 34, ay + Math.sin(a) * 34 - 6);
    ctx.stroke();
    disc(ctx, ax + Math.cos(a) * 34, ay + Math.sin(a) * 34 - 6, 3.6, '#ffd3de');
  }
  const fish = (x, y, s, body, stripe, flip = 1) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
    ellipse(ctx, 0, 0, 24, 13, body);
    poly(ctx, [[-20, 0], [-38, -13], [-38, 13]], body);
    poly(ctx, [[-4, -11], [8, -11], [4, -21]], body);
    if (stripe) {
      ctx.fillStyle = stripe;
      ctx.beginPath(); ctx.ellipse(9, 0, 5.4, 12, 0.18, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-9, 0, 4.4, 11, 0.18, 0, Math.PI * 2); ctx.fill();
    }
    disc(ctx, 15, -3, 3, '#10222e');
    disc(ctx, 16, -4, 1.1, '#fff');
    ctx.restore();
  };
  fish(238, 462, 0.92, d.has('clown') ? '#3a8ae8' : '#f28c34', '#ffffff');
  // turtle — pattern shell, head out; a flipper band changes in B? use scarf of seaweed
  const tux = 402, tuy = 196;
  ellipse(ctx, tux - 52, tuy + 26, 26, 11, '#4c8a6e', 0.7);
  ellipse(ctx, tux + 48, tuy + 30, 24, 10, '#4c8a6e', -0.6);
  ellipse(ctx, tux - 46, tuy - 24, 22, 10, '#579a7a', -0.7);
  ellipse(ctx, tux, tuy, 62, 44, '#3f7a5c');
  ellipse(ctx, tux, tuy, 50, 34, '#579a6e');
  for (const [dx, dy, rr] of [[0, 0, 17], [-30, -8, 12], [30, -8, 12], [-26, 14, 11], [26, 14, 11], [0, -24, 10]]) {
    ctx.strokeStyle = 'rgba(30,70,48,.8)'; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const px = tux + dx + Math.cos(a) * rr, py = tuy + dy + Math.sin(a) * rr * 0.78;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.stroke();
  }
  ellipse(ctx, tux + 72, tuy - 8, 17, 12, '#6eae86', -0.25);
  disc(ctx, tux + 80, tuy - 12, 2.8, '#10222e');
  ellipse(ctx, tux + 86, tuy - 2, 5, 3, '#579a7a', -0.3);
  if (d.has('turtle-hat')) {
    poly(ctx, [[tux + 56, tuy - 20], [tux + 90, tuy - 22], [tux + 73, tuy - 44]], '#e85a7a');
    disc(ctx, tux + 73, tuy - 45, 5, '#ffd97a');
  }
  // school of small fish — one extra row member in B
  const school = [[120, 150], [162, 128], [204, 152], [146, 182], [190, 186], [232, 122], [96, 196]];
  school.forEach(([x, y], i) => fish(x, y, 0.52, i % 2 ? '#ffd97a' : '#7ad4e8', null));
  if (d.has('school')) fish(262, 168, 0.52, '#ffd97a', null);
  // seahorse — only in B
  if (d.has('seahorse')) {
    const sx = 512, sy = 330;
    ctx.strokeStyle = '#f2b234'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 44);
    ctx.quadraticCurveTo(sx + 22, sy - 20, sx + 6, sy + 8);
    ctx.quadraticCurveTo(sx - 8, sy + 32, sx + 12, sy + 44);
    ctx.stroke();
    ellipse(ctx, sx + 8, sy - 50, 13, 9, '#f2b234', 0.4);
    poly(ctx, [[sx + 18, sy - 52], [sx + 34, sy - 47], [sx + 18, sy - 43]], '#e09a24');
    disc(ctx, sx + 10, sy - 53, 2.6, '#10222e');
    poly(ctx, [[sx - 4, sy - 58], [sx + 2, sy - 72], [sx + 8, sy - 58]], '#e09a24');
    ellipse(ctx, sx - 8, sy - 14, 12, 6, 'rgba(255,217,122,.85)', -0.7);
    ellipse(ctx, sx + 14, sy + 18, 9, 13, '#f7c95c');
  }
  // starfish — five arms in A, six in B
  const starfish = (x, y, arms, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < arms * 2; i++) {
      const a = (i / (arms * 2)) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 ? 12 : 27;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.82;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    disc(ctx, x, y, 5, 'rgba(255,255,255,.55)');
    for (let i = 0; i < arms; i++) {
      const a = (i / arms) * Math.PI * 2 - Math.PI / 2;
      disc(ctx, x + Math.cos(a) * 16, y + Math.sin(a) * 13, 2.4, 'rgba(255,255,255,.6)');
    }
  };
  starfish(352, 522, d.has('starfish') ? 6 : 5, '#ff9d5c');
  starfish(64, 470, 5, '#e85a8a');
  // treasure chest — lid opens in B
  const chx = 486, chy = 500;
  if (d.has('chest')) {
    ctx.save(); ctx.translate(chx - 34, chy - 26); ctx.rotate(-0.85);
    rrect(ctx, 0, -20, 68, 22, 9, '#7a4a2c');
    rect(ctx, 30, -20, 8, 22, '#e8b34b');
    ctx.restore();
    for (let i = 0; i < 12; i++) disc(ctx, chx - 26 + r() * 52, chy - 30 - r() * 10, 6.4, '#ffd97a');
    glow(ctx, chx, chy - 34, 44, 'rgba(255,217,122,.5)');
    sparkle(ctx, chx - 18, chy - 52, 9, '#fff3c4');
    sparkle(ctx, chx + 22, chy - 44, 7, '#fff3c4');
  } else {
    ctx.fillStyle = '#7a4a2c';
    ctx.beginPath(); ctx.arc(chx, chy - 24, 35, Math.PI, 0); ctx.closePath(); ctx.fill();
    rect(ctx, chx - 4, chy - 58, 8, 34, '#e8b34b');
  }
  rrect(ctx, chx - 36, chy - 26, 72, 34, 5, '#8a5636');
  rect(ctx, chx - 36, chy - 26, 72, 7, '#6e4226');
  rrect(ctx, chx - 8, chy - 30, 16, 20, 4, '#e8b34b');
  disc(ctx, chx, chy - 20, 3.4, '#7a5a14');
  // jellyfish — pink in A, teal in B
  const jx = 96, jy = 300;
  const jelly = d.has('jelly') ? 'rgba(90,220,210,.8)' : 'rgba(255,150,190,.8)';
  ctx.fillStyle = jelly;
  ctx.beginPath(); ctx.arc(jx, jy, 30, Math.PI, 0); ctx.closePath(); ctx.fill();
  ellipse(ctx, jx, jy, 30, 8, jelly);
  disc(ctx, jx - 10, jy - 16, 5, 'rgba(255,255,255,.5)');
  ctx.strokeStyle = jelly; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const tx0 = jx - 24 + i * 9.6;
    ctx.beginPath(); ctx.moveTo(tx0, jy + 4);
    ctx.quadraticCurveTo(tx0 + 8, jy + 30, tx0 - 4, jy + 56 + (i % 2) * 12);
    ctx.stroke();
  }
  // bubbles + plankton
  for (let i = 0; i < 42; i++) {
    const x = r() * W, y = r() * 470, rr = 1.6 + r() * 4.6;
    ring(ctx, x, y, rr, 'rgba(230,248,255,.55)', 1.4);
    disc(ctx, x - rr * 0.35, y - rr * 0.35, rr * 0.28, 'rgba(255,255,255,.8)');
  }
  speckle(ctx, r, 90, 30, 470, ['rgba(255,255,255,.35)'], 1.3);
  // seaweed foreground
  const weed = (x, y, s, color) => {
    ctx.strokeStyle = color; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 9 * s, y);
      ctx.quadraticCurveTo(x + i * 9 * s - 14 * s, y - 44 * s, x + i * 9 * s + 6 * s, y - 82 * s - i * 7 * s);
      ctx.stroke();
    }
  };
  weed(18, 556, 1, '#2e8a5c');
  weed(556, 556, 0.85, '#357a52');
  finish(ctx, r);
}

export const SCENES_B = [
  {
    id: 'market', name: 'The Night Market', blurb: 'Lanterns, fruit stalls and a dog with a red collar.',
    seed: 3092, paint: paintMarket,
    diffs: [
      { id: 'lantern', x: 372, y: 132, r: 38, label: 'A lantern changed colour' },
      { id: 'sign', x: 300, y: 285, r: 40, label: 'The sign traded moon for star' },
      { id: 'fruit', x: 130, y: 420, r: 42, label: 'The oranges became apples' },
      { id: 'fabric', x: 322, y: 422, r: 42, label: 'A fabric bolt changed colour' },
      { id: 'vase', x: 444, y: 412, r: 42, label: 'The tall vase disappeared' },
      { id: 'umbrella', x: 213, y: 432, r: 44, label: 'The umbrella opened' },
      { id: 'dog', x: 218, y: 492, r: 40, label: 'A dog climbed the crate' },
    ],
  },
  {
    id: 'desert', name: 'The Desert Observatory', blurb: 'A ringed planet, a telescope and blue fire.',
    seed: 6613, paint: paintDesert,
    diffs: [
      { id: 'rings', x: 128, y: 108, r: 52, label: 'The planet lost its rings' },
      { id: 'meteor', x: 346, y: 98, r: 48, label: 'A shooting star crossed' },
      { id: 'scope', x: 300, y: 330, r: 56, label: 'The telescope swung round' },
      { id: 'cactus', x: 52, y: 392, r: 44, label: 'The cactus bloomed' },
      { id: 'tent', x: 104, y: 472, r: 50, label: 'The tent changed colour' },
      { id: 'fire', x: 478, y: 488, r: 44, label: 'The campfire turned blue' },
    ],
  },
  {
    id: 'reef', name: 'The Coral Reef', blurb: 'A turtle in a party hat and a chest of gold.',
    seed: 2049, paint: paintReef,
    diffs: [
      { id: 'school', x: 262, y: 168, r: 38, label: 'Another fish joined the school' },
      { id: 'turtle-hat', x: 475, y: 162, r: 42, label: 'The turtle got a party hat' },
      { id: 'jelly', x: 96, y: 318, r: 46, label: 'The jellyfish changed colour' },
      { id: 'seahorse', x: 512, y: 330, r: 46, label: 'A seahorse drifted in' },
      { id: 'clown', x: 238, y: 462, r: 40, label: 'The clownfish turned blue' },
      { id: 'starfish', x: 352, y: 522, r: 38, label: 'The starfish grew an arm' },
      { id: 'chest', x: 486, y: 474, r: 48, label: 'The treasure chest opened' },
    ],
  },
];
