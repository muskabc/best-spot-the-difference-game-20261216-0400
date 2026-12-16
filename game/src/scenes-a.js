// scenes-a.js — the first three twin scenes: harbour, alpine village, garden.
// Each painter receives `d`, a Set of difference ids that are "switched on"
// for picture B. Picture A is painted with an empty set. The diff list beside
// each painter gives the click target (x, y, radius) and the label revealed
// when a player finds it. Coordinates are in the 600×560 scene space.

import {
  W, H, rng, sky, disc, ellipse, rect, rrect, poly, line, glow, sparkle,
  starField, cloud, pine, roundTree, house, lamp, bird, flower, speckle,
  waveBand, finish, pick,
} from './paint.js';

/* ------------------------------------------------------------------ */
/* 1. Harbour at Dusk                                                  */
/* ------------------------------------------------------------------ */

function paintHarbour(ctx, d) {
  const r = rng(1207);
  sky(ctx, [[0, '#241a4d'], [0.34, '#5b2a63'], [0.58, '#c65b4e'], [0.72, '#f2a65a'], [0.76, '#f7c873']], 430);
  starField(ctx, r, 90, 190);
  // moon — crescent in A, full in B
  glow(ctx, 502, 80, 74, 'rgba(255,240,200,.35)');
  disc(ctx, 502, 80, 30, '#fdf3d0');
  if (!d.has('moon')) disc(ctx, 518, 70, 26, '#2c1e52');
  else { disc(ctx, 492, 70, 6, '#e8d9ae'); disc(ctx, 512, 92, 4.5, '#e8d9ae'); }
  cloud(ctx, 150, 84, 1.1, 'rgba(70,40,90,.75)');
  cloud(ctx, 360, 128, 0.85, 'rgba(110,55,95,.65)');
  cloud(ctx, 84, 168, 0.7, 'rgba(150,70,90,.55)');
  bird(ctx, 238, 118, 1, '#2a1c3e');
  bird(ctx, 282, 96, 0.8, '#2a1c3e');
  if (d.has('gull')) bird(ctx, 330, 150, 1.15, '#2a1c3e');
  // far headland + shore houses (right)
  poly(ctx, [[330, 430], [420, 336], [520, 306], [600, 330], [600, 430]], '#3d2748');
  poly(ctx, [[0, 430], [0, 372], [90, 348], [210, 392], [300, 430]], '#33203f');
  const homes = [
    [428, 392, 54, 46, '#6e4258', '#3a2340'],
    [492, 378, 62, 54, '#7d4a4a', '#40263a'],
    [548, 398, 48, 42, '#5d3d5e', '#33203f'],
  ];
  homes.forEach(([x, y, w, h, wall, roof], i) => {
    const wins = house(ctx, x, y, w, h, wall, roof);
    if (i === 1 && d.has('window')) rrect(ctx, wins[0][0] - 8, wins[0][1] - 9, 16, 18, 3, '#241631');
  });
  pine(ctx, 414, 404, 0.9, '#241631', '#2f1e40');
  pine(ctx, 586, 372, 0.8, '#241631', '#2f1e40');
  // sea
  const sea = ctx.createLinearGradient(0, 420, 0, H);
  sea.addColorStop(0, '#e8895a'); sea.addColorStop(0.25, '#8a4a63'); sea.addColorStop(1, '#2c2a55');
  ctx.fillStyle = sea; ctx.fillRect(0, 420, W, H - 420);
  for (let i = 0; i < 130; i++) {
    const y = 428 + r() * 118, len = 8 + r() * 34;
    line(ctx, r() * W, y, r() * W * 0 + 0, y, 'rgba(0,0,0,0)', 0); // keep rng stream aligned
    const x = (i * 47) % W + r() * 30;
    line(ctx, x, y, x + len, y, `rgba(255,${190 + Math.floor(r() * 50)},140,${0.14 + r() * 0.3})`, 2);
  }
  // moon glitter path
  for (let i = 0; i < 26; i++) {
    const y = 432 + i * 5, x = 502 + (r() - 0.5) * (14 + i * 2.2);
    line(ctx, x - 9 - r() * 12, y, x + 9 + r() * 12, y, 'rgba(253,243,208,.5)', 2.4);
  }
  // lighthouse on rocks (left)
  poly(ctx, [[18, 470], [52, 408], [128, 404], [168, 470], [150, 492], [40, 492]], '#2a1c38');
  poly(ctx, [[40, 452], [76, 420], [110, 448], [88, 470], [52, 468]], '#38264a');
  const stripe = d.has('stripes') ? '#1f8a80' : '#c9403d';
  for (let i = 0; i < 4; i++) {
    const y = 404 - i * 42, wTop = 44 - i * 5, wBot = 49 - i * 5;
    poly(ctx, [[92 - wBot / 2, y], [92 + wBot / 2, y], [92 + wTop / 2, y - 42], [92 - wTop / 2, y - 42]],
      i % 2 ? '#f3e6cf' : stripe);
  }
  rect(ctx, 66, 214, 52, 10, '#2a1c38');
  rrect(ctx, 76, 182, 32, 34, 4, '#ffd97a');
  glow(ctx, 92, 199, 58, 'rgba(255,215,120,.55)');
  poly(ctx, [[70, 184], [114, 184], [92, 158]], '#2a1c38');
  disc(ctx, 92, 152, 4, '#e8b34b');
  // light beam sweeping right
  const beam = ctx.createLinearGradient(108, 199, 430, 300);
  beam.addColorStop(0, 'rgba(255,230,160,.4)'); beam.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = beam;
  poly(ctx, [[108, 190], [440, 268], [440, 338], [108, 210]], beam);
  // sailboat centre
  const bx = 322, by = 452;
  line(ctx, bx, by - 96, bx, by, '#241631', 4);
  poly(ctx, [[bx + 4, by - 94], [bx + 4, by - 8], [bx + 52, by - 8]], '#f6ecd8');
  poly(ctx, [[bx - 4, by - 84], [bx - 4, by - 8], [bx - 40, by - 8]], d.has('sail') ? '#2e8f86' : '#e8b34b');
  poly(ctx, [[bx - 46, by], [bx + 58, by], [bx + 42, by + 20], [bx - 30, by + 20]], '#7a3b2e');
  rect(ctx, bx - 46, by - 4, 104, 6, '#f3e6cf');
  ellipse(ctx, bx + 6, by + 30, 52, 6, 'rgba(20,14,40,.35)');
  // little rowboat (vanishes in B)
  if (!d.has('rowboat')) {
    poly(ctx, [[150, 466], [214, 466], [200, 484], [164, 484]], '#4a6e8a');
    rect(ctx, 150, 460, 64, 7, '#d9c9a8');
    line(ctx, 196, 462, 228, 440, '#8a6a45', 4);
    ellipse(ctx, 182, 492, 38, 5, 'rgba(20,14,40,.35)');
  }
  // buoy — red in A, green in B
  const buoy = d.has('buoy') ? '#2fae6e' : '#d64541';
  poly(ctx, [[462, 486], [486, 486], [474, 452]], buoy);
  rect(ctx, 466, 470, 16, 6, '#f6ecd8');
  disc(ctx, 474, 448, 5, '#ffd97a');
  glow(ctx, 474, 448, 20, 'rgba(255,215,120,.5)');
  ellipse(ctx, 474, 492, 20, 4, 'rgba(20,14,40,.4)');
  // pier foreground
  poly(ctx, [[0, H], [0, 516], [300, 500], [600, 522], [600, H]], '#241631');
  for (let x = 8; x < W; x += 34) line(ctx, x, 512 + Math.sin(x / 90) * 6, x + 4, H, 'rgba(120,84,140,.35)', 3);
  lamp(ctx, 238, 522, 0.95);
  lamp(ctx, 548, 530, 0.95);
  // crates & barrels
  rrect(ctx, 36, 512, 40, 34, 3, '#6e4a2c'); line(ctx, 36, 512, 76, 546, '#54371f', 3); line(ctx, 76, 512, 36, 546, '#54371f', 3);
  rrect(ctx, 82, 520, 30, 27, 3, '#7d5636');
  ellipse(ctx, 128, 520, 15, 6, '#8a6a45'); rect(ctx, 113, 520, 30, 26, '#6e4a2c'); ellipse(ctx, 128, 546, 15, 6, '#54371f');
  // cat on the pier — only in B
  if (d.has('cat')) {
    const cx = 430, cy = 528;
    ellipse(ctx, cx, cy - 12, 15, 12, '#15101f');
    disc(ctx, cx + 13, cy - 26, 9, '#15101f');
    poly(ctx, [[cx + 6, cy - 32], [cx + 9, cy - 42], [cx + 13, cy - 33]], '#15101f');
    poly(ctx, [[cx + 15, cy - 33], [cx + 20, cy - 42], [cx + 22, cy - 31]], '#15101f');
    ctx.strokeStyle = '#15101f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 14, cy - 6);
    ctx.quadraticCurveTo(cx - 30, cy - 14, cx - 26, cy - 32); ctx.stroke();
    disc(ctx, cx + 16, cy - 27, 1.8, '#ffd97a');
  }
  finish(ctx, r);
}

/* ------------------------------------------------------------------ */
/* 2. Alpine Village                                                   */
/* ------------------------------------------------------------------ */

function paintAlpine(ctx, d) {
  const r = rng(8841);
  sky(ctx, [[0, '#1d2f5e'], [0.45, '#4a6ea8'], [0.75, '#a8c4e2'], [1, '#e8eef4']], 360);
  starField(ctx, r, 70, 150);
  glow(ctx, 84, 74, 66, 'rgba(255,240,200,.4)');
  disc(ctx, 84, 74, 26, '#fdf3d0');
  disc(ctx, 98, 64, 22, '#2c4472');
  cloud(ctx, 300, 70, 0.9, 'rgba(240,246,252,.85)');
  cloud(ctx, 500, 110, 0.75, 'rgba(226,236,248,.8)');
  // mountain range
  const peaks = [[-20, 360, 150, 120], [110, 360, 300, 78], [250, 360, 420, 130], [400, 360, 545, 96], [500, 360, 640, 170]];
  for (const [x0, y0, px, py] of peaks) {
    poly(ctx, [[x0, y0], [px, py], [px + (px - x0), y0]], '#5a7396');
    poly(ctx, [[px - 34, py + 52], [px, py], [px + 34, py + 52], [px + 12, py + 40], [px, py + 56], [px - 14, py + 38]], '#f4f8fc');
  }
  // summit flag — red in A, teal in B
  line(ctx, 300, 78, 300, 44, '#33241a', 3);
  poly(ctx, [[300, 44], [330, 52], [300, 62]], d.has('flag') ? '#1f9a8a' : '#d64541');
  // gondola cable + cabins
  ctx.strokeStyle = 'rgba(30,40,60,.75)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-6, 196); ctx.quadraticCurveTo(300, 268, 606, 150); ctx.stroke();
  const cabin = (x, y, color) => {
    line(ctx, x, y - 26, x, y - 8, '#26324a', 4);
    rrect(ctx, x - 21, y - 8, 42, 36, 7, color);
    rrect(ctx, x - 16, y - 2, 32, 15, 3, '#cfe4f4');
    line(ctx, x, y - 2, x, y + 13, 'rgba(60,80,110,.6)', 2);
  };
  cabin(150, 238, '#d64541');
  cabin(372, 232, d.has('gondola') ? '#f2b234' : '#2e7fa8');
  cabin(512, 192, '#7a4a9e');
  // snowy slopes
  waveBand(ctx, 344, 16, '#dfeaf4', r, 1.2);
  waveBand(ctx, 412, 14, '#eef4fa', r, 4.1);
  // pine forest rows
  for (let i = 0; i < 15; i++) {
    const x = 18 + i * 41 + (r() - 0.5) * 14, y = 402 + r() * 26, s = 0.75 + r() * 0.5;
    if (i === 2 && d.has('pine')) continue;
    pine(ctx, x, y, s, '#1e4636', '#2a5c46');
    disc(ctx, x, y - 78 * s, 4 * s, '#f4f8fc');
  }
  // chalets
  const chalet = (x, y, w, h, wall, roof, smoke) => {
    rect(ctx, x, y - h, w, h, wall);
    poly(ctx, [[x - 12, y - h + 4], [x + w + 12, y - h + 4], [x + w / 2, y - h - 34]], roof);
    poly(ctx, [[x - 12, y - h + 4], [x + w + 12, y - h + 4], [x + w / 2, y - h - 34]], 'rgba(244,248,252,.0)');
    line(ctx, x - 12, y - h + 4, x + w / 2, y - h - 34, '#f4f8fc', 6);
    line(ctx, x + w + 12, y - h + 4, x + w / 2, y - h - 34, '#f4f8fc', 6);
    rect(ctx, x + w - 20, y - h - 26, 12, 24, '#6e4a3a');
    if (smoke) for (let i = 0; i < 4; i++) {
      disc(ctx, x + w - 14 + i * 7, y - h - 36 - i * 13, 6 + i * 2.6, `rgba(240,246,252,${0.75 - i * 0.14})`);
    }
    rrect(ctx, x + w / 2 - 9, y - 34, 18, 34, 8, '#40260f');
    for (const fx of [0.2, 0.8]) {
      rrect(ctx, x + w * fx - 9, y - h + 16, 18, 20, 3, '#ffd97a');
      glow(ctx, x + w * fx, y - h + 26, 24, 'rgba(255,205,110,.35)');
    }
    // string lights under the eaves
    for (let i = 0; i <= 8; i++) {
      const lx = x + 4 + (w - 8) * (i / 8), ly = y - h + 10 + Math.sin(i / 8 * Math.PI) * 5;
      disc(ctx, lx, ly, 3, pick(r, ['#ff7a7a', '#ffd97a', '#4fd1c5', '#a8c4ff']));
    }
  };
  chalet(66, 486, 118, 74, '#7a5230', '#4a2e1c', !d.has('smoke'));
  chalet(398, 478, 104, 66, '#8a5f38', '#54371f', true);
  // frozen lake with a skater (skater vanishes in B)
  ellipse(ctx, 288, 502, 118, 34, '#bcd8ec');
  ellipse(ctx, 288, 498, 104, 27, '#d4e8f6');
  for (let i = 0; i < 12; i++) {
    const x = 210 + r() * 160, y = 486 + r() * 30;
    line(ctx, x, y, x + 16 + r() * 22, y + (r() - 0.5) * 6, 'rgba(255,255,255,.75)', 2);
  }
  if (!d.has('skater')) {
    const sx = 288, sy = 500;
    disc(ctx, sx, sy - 34, 7, '#f2c9a0');
    poly(ctx, [[sx - 8, sy - 40], [sx + 8, sy - 40], [sx + 4, sy - 48], [sx - 4, sy - 48]], '#d64541');
    line(ctx, sx, sy - 27, sx - 3, sy - 8, '#c9403d', 7);
    line(ctx, sx - 2, sy - 22, sx - 20, sy - 14, '#c9403d', 5);
    line(ctx, sx - 2, sy - 22, sx + 17, sy - 30, '#c9403d', 5);
    line(ctx, sx - 3, sy - 8, sx - 12, sy + 8, '#2c3e5e', 5);
    line(ctx, sx - 3, sy - 8, sx + 14, sy + 2, '#2c3e5e', 5);
    line(ctx, sx - 18, sy + 10, sx - 5, sy + 10, '#8a97a8', 2.4);
    line(ctx, sx + 8, sy + 5, sx + 21, sy + 5, '#8a97a8', 2.4);
  }
  // snowman — scarf in A, bare in B
  const nx = 532, ny = 522;
  disc(ctx, nx, ny - 16, 24, '#f7fafc');
  disc(ctx, nx, ny - 52, 16, '#f7fafc');
  disc(ctx, nx - 5, ny - 56, 2.4, '#26324a'); disc(ctx, nx + 5, ny - 56, 2.4, '#26324a');
  poly(ctx, [[nx, ny - 50], [nx + 18, ny - 47], [nx, ny - 44]], '#f28c34');
  disc(ctx, nx, ny - 26, 2.6, '#26324a'); disc(ctx, nx, ny - 14, 2.6, '#26324a');
  line(ctx, nx - 20, ny - 34, nx - 42, ny - 52, '#6e4a2c', 4);
  line(ctx, nx + 20, ny - 34, nx + 40, ny - 46, '#6e4a2c', 4);
  if (!d.has('scarf')) {
    rrect(ctx, nx - 15, ny - 42, 30, 9, 4, '#d64541');
    rrect(ctx, nx + 6, ny - 36, 9, 24, 4, '#c9403d');
  }
  rect(ctx, nx - 13, ny - 72, 26, 6, '#26324a');
  rect(ctx, nx - 9, ny - 90, 18, 19, '#26324a');
  // deer at the treeline — only in B
  if (d.has('deer')) {
    const dx = 330, dy = 438;
    ellipse(ctx, dx, dy - 26, 24, 13, '#8a5a38');
    line(ctx, dx + 18, dy - 32, dx + 30, dy - 52, '#8a5a38', 9);
    ellipse(ctx, dx + 34, dy - 54, 10, 6.5, '#96683f', 0.5);
    line(ctx, dx + 30, dy - 60, dx + 24, dy - 76, '#6e4a2c', 3);
    line(ctx, dx + 30, dy - 68, dx + 18, dy - 74, '#6e4a2c', 2.4);
    line(ctx, dx + 36, dy - 60, dx + 40, dy - 78, '#6e4a2c', 3);
    line(ctx, dx + 38, dy - 70, dx + 48, dy - 76, '#6e4a2c', 2.4);
    for (const lx of [-16, -8, 12, 19]) line(ctx, dx + lx, dy - 16, dx + lx, dy + 8, '#7a4e2e', 4.4);
    disc(ctx, dx - 24, dy - 32, 5, '#f4ead8');
  }
  // foreground drifts + falling snow
  waveBand(ctx, 528, 10, '#f7fafc', r, 2.6);
  for (let i = 0; i < 150; i++) disc(ctx, r() * W, r() * H, 1 + r() * 2.2, `rgba(255,255,255,${0.4 + r() * 0.55})`);
  lamp(ctx, 238, 540, 0.9);
  finish(ctx, r);
}

/* ------------------------------------------------------------------ */
/* 3. The Botanical Garden                                             */
/* ------------------------------------------------------------------ */

function paintGarden(ctx, d) {
  const r = rng(5177);
  sky(ctx, [[0, '#8ec9e8'], [0.5, '#c4e4f2'], [0.78, '#eef6e4']], 330);
  glow(ctx, 522, 70, 78, 'rgba(255,236,170,.75)');
  disc(ctx, 522, 70, 30, '#fff3c4');
  cloud(ctx, 130, 76, 1, 'rgba(255,255,255,.92)');
  cloud(ctx, 356, 52, 0.8, 'rgba(255,255,255,.85)');
  bird(ctx, 250, 108, 0.9, '#3a5a72');
  bird(ctx, 292, 88, 0.7, '#3a5a72');
  // glasshouse dome (centre back)
  const gx = 300, gy = 338;
  ctx.fillStyle = 'rgba(190,228,240,.55)';
  ctx.beginPath(); ctx.arc(gx, gy, 128, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,110,130,.8)'; ctx.lineWidth = 3;
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    ctx.beginPath(); ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + Math.cos(a) * 128, gy + Math.sin(a) * 128, gx + Math.cos(a) * 128, gy);
    ctx.stroke();
  }
  for (const rr of [44, 84, 118]) {
    ctx.beginPath(); ctx.arc(gx, gy, rr, Math.PI, 0); ctx.stroke();
  }
  rect(ctx, gx - 140, gy - 6, 280, 12, '#7a8a7a');
  // palms silhouetted inside
  for (const px of [gx - 74, gx + 58]) {
    line(ctx, px, gy, px + 6, gy - 74, 'rgba(46,94,62,.8)', 6);
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.5;
      ctx.strokeStyle = 'rgba(46,120,72,.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px + 6, gy - 74);
      ctx.quadraticCurveTo(px + 6 + Math.cos(a) * 34, gy - 74 + Math.sin(a) * 30,
        px + 6 + Math.cos(a) * 52, gy - 74 + Math.sin(a) * 30 + 20);
      ctx.stroke();
    }
  }
  // weathervane arrow flips in B
  line(ctx, gx, gy - 128, gx, gy - 156, '#4a5a52', 3.4);
  const dir = d.has('vane') ? -1 : 1;
  poly(ctx, [[gx + dir * 24, gy - 150], [gx + dir * 8, gy - 156], [gx + dir * 8, gy - 144]], '#c98a2e');
  line(ctx, gx - dir * 20, gy - 150, gx + dir * 10, gy - 150, '#4a5a52', 3);
  disc(ctx, gx - dir * 22, gy - 150, 4.4, '#c98a2e');
  // lawn + hedges
  waveBand(ctx, 336, 12, '#79b264', r, 0.7);
  waveBand(ctx, 428, 14, '#5f9c4e', r, 3.3);
  for (let i = 0; i < 9; i++) {
    const x = 30 + i * 68, y = 356 + (i % 2) * 8;
    ellipse(ctx, x, y, 36, 17, i % 2 ? '#4c8a44' : '#579a4c');
  }
  // topiary pair — left one turns conical in B
  const topiary = (x, y, cone) => {
    rrect(ctx, x - 17, y - 24, 34, 26, 4, '#b06a44');
    rect(ctx, x - 20, y - 30, 40, 8, '#c47a50');
    line(ctx, x, y - 28, x, y - 48, '#5a4630', 6);
    if (cone) {
      poly(ctx, [[x - 30, y - 44], [x + 30, y - 44], [x, y - 138]], '#3f7a3a');
      poly(ctx, [[x - 22, y - 74], [x + 22, y - 74], [x, y - 138]], '#4c8a44');
    } else {
      disc(ctx, x, y - 86, 40, '#3f7a3a');
      disc(ctx, x - 14, y - 100, 24, '#4c8a44');
      disc(ctx, x + 16, y - 72, 20, '#579a4c');
    }
    for (let i = 0; i < 8; i++) disc(ctx, x + (r() - 0.5) * 56, y - 60 - r() * 56, 3.4, '#ff9db0');
  };
  topiary(96, 470, d.has('topiary'));
  topiary(504, 470, false);
  // flower beds — right bed changes colour in B
  const bed = (x, y, w, colors) => {
    ellipse(ctx, x, y, w / 2, 26, '#4a3826');
    ellipse(ctx, x, y - 4, w / 2 - 8, 20, '#5a4630');
    for (let i = 0; i < 26; i++) {
      const fx = x + (r() - 0.5) * (w - 26), fy = y - 2 + (r() - 0.5) * 26;
      flower(ctx, fx, fy + 8, 0.72 + r() * 0.4, pick(r, colors));
    }
  };
  bed(150, 522, 210, ['#ff7a9d', '#ffb3c7', '#ff5a7a', '#ffd97a']);
  bed(452, 522, 210, d.has('bed') ? ['#7ab8ff', '#a8c4ff', '#5a8aff', '#c4b5fd'] : ['#ff9d5c', '#ffb37a', '#ff7a4d', '#ffd97a']);
  // fountain centre
  const fx = 300, fy = 486;
  ellipse(ctx, fx, fy, 92, 24, '#8aa8b8');
  ellipse(ctx, fx, fy - 5, 84, 19, '#a8d4e8');
  rect(ctx, fx - 9, fy - 62, 18, 58, '#9ab4c2');
  ellipse(ctx, fx, fy - 64, 40, 11, '#8aa8b8');
  ellipse(ctx, fx, fy - 67, 34, 8, '#a8d4e8');
  disc(ctx, fx, fy - 84, 11, '#9ab4c2');
  // water jets — centre jet missing in B
  ctx.strokeStyle = 'rgba(220,242,252,.9)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  const jet = (x0, y0, cx, cy, x1, y1) => {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
  };
  jet(fx - 30, fy - 66, fx - 66, fy - 44, fx - 74, fy - 8);
  jet(fx + 30, fy - 66, fx + 66, fy - 44, fx + 74, fy - 8);
  if (!d.has('jet')) {
    jet(fx, fy - 94, fx - 16, fy - 140, fx - 34, fy - 72);
    jet(fx, fy - 94, fx + 16, fy - 140, fx + 34, fy - 72);
    jet(fx, fy - 94, fx, fy - 152, fx, fy - 70);
    for (let i = 0; i < 14; i++) disc(ctx, fx + (r() - 0.5) * 70, fy - 96 - r() * 44, 2.2, 'rgba(230,248,255,.9)');
  }
  // pond with ducks (bottom-left corner of lawn, extra duck in B)
  ellipse(ctx, 84, 420, 62, 17, '#7ab8d4');
  ellipse(ctx, 84, 417, 54, 13, '#9fd0e8');
  const duck = (x, y, s) => {
    ellipse(ctx, x, y, 13 * s, 8 * s, '#f6f2e4');
    disc(ctx, x + 11 * s, y - 8 * s, 6 * s, '#f6f2e4');
    poly(ctx, [[x + 16 * s, y - 8 * s], [x + 24 * s, y - 6 * s], [x + 16 * s, y - 4 * s]], '#f28c34');
    disc(ctx, x + 12 * s, y - 9 * s, 1.6 * s, '#26324a');
    poly(ctx, [[x - 12 * s, y - 3 * s], [x - 20 * s, y - 9 * s], [x - 9 * s, y + 2 * s]], '#e8e0cc');
  };
  duck(66, 418, 1);
  if (d.has('duck')) duck(112, 426, 0.8);
  // bench + parasol (parasol vanishes in B)
  const bx = 452, by = 446;
  if (!d.has('parasol')) {
    line(ctx, bx + 34, by, bx + 34, by - 78, '#7a5a38', 4);
    poly(ctx, [[bx - 16, by - 66], [bx + 84, by - 66], [bx + 34, by - 102]], '#e85a7a');
    poly(ctx, [[bx + 9, by - 66], [bx + 59, by - 66], [bx + 34, by - 102]], '#f6ecd8');
  }
  for (let i = 0; i < 3; i++) rect(ctx, bx - 34, by - 40 + i * 11, 92, 7, '#8a6238');
  rect(ctx, bx - 34, by - 8, 92, 8, '#7a5630');
  rect(ctx, bx - 28, by, 7, 20, '#4a3826'); rect(ctx, bx + 46, by, 7, 20, '#4a3826');
  // peacock — tail fanned in B, folded in A
  const px = 176, py = 452;
  if (d.has('peacock')) {
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.3;
      const tx = px + Math.cos(a) * 58, ty = py - 26 + Math.sin(a) * 58;
      line(ctx, px, py - 22, tx, ty, '#2e7a6e', 3.4);
      ellipse(ctx, tx, ty, 9, 13, '#1f9a8a', a + Math.PI / 2);
      ellipse(ctx, tx, ty, 5, 8, '#2e5ea8', a + Math.PI / 2);
      disc(ctx, tx, ty, 2.6, '#ffd97a');
    }
  } else {
    poly(ctx, [[px - 6, py - 24], [px - 64, py + 8], [px - 52, py + 14], [px + 2, py - 12]], '#2e7a6e');
    for (let i = 0; i < 4; i++) ellipse(ctx, px - 20 - i * 11, py - 8 + i * 5, 5, 7, '#1f9a8a', 0.9);
  }
  ellipse(ctx, px, py - 18, 17, 12, '#2456a8', -0.3);
  line(ctx, px + 12, py - 24, px + 20, py - 44, '#2456a8', 7);
  disc(ctx, px + 21, py - 47, 7, '#2e6ec4');
  poly(ctx, [[px + 27, py - 47], [px + 36, py - 44], [px + 27, py - 42]], '#e8b34b');
  disc(ctx, px + 22, py - 48, 1.8, '#101820');
  for (let i = -1; i <= 1; i++) {
    line(ctx, px + 21, py - 53, px + 21 + i * 6, py - 64, '#2e6ec4', 2);
    disc(ctx, px + 21 + i * 6, py - 65, 2.8, '#4fd1c5');
  }
  line(ctx, px - 4, py - 8, px - 4, py + 6, '#7a5a38', 3);
  line(ctx, px + 6, py - 8, px + 6, py + 6, '#7a5a38', 3);
  // butterflies — one turns purple in B
  const butterfly = (x, y, color) => {
    ellipse(ctx, x - 9, y - 4, 10, 6, color, -0.6);
    ellipse(ctx, x + 9, y - 4, 10, 6, color, 0.6);
    ellipse(ctx, x - 7, y + 5, 7, 4.6, color, 0.5);
    ellipse(ctx, x + 7, y + 5, 7, 4.6, color, -0.5);
    ellipse(ctx, x, y, 2.6, 8, '#33241a');
  };
  butterfly(120, 268, '#f28c34');
  butterfly(478, 240, d.has('butterfly') ? '#9a5ae8' : '#f2d234');
  butterfly(392, 300, '#ff7a9d');
  roundTree(ctx, 548, 372, 0.95, '#5a4630', '#4c8a44', '#5f9c4e', r);
  roundTree(ctx, 48, 384, 0.8, '#5a4630', '#579a4c', '#4c8a44', r);
  speckle(ctx, r, 120, 440, 556, ['rgba(255,255,255,.5)', 'rgba(255,217,122,.6)', 'rgba(255,157,176,.6)'], 1.8);
  finish(ctx, r);
}

export const SCENES_A = [
  {
    id: 'harbour', name: 'Harbour at Dusk', blurb: 'A lighthouse, two boats and a cat that may not exist.',
    seed: 1207, paint: paintHarbour,
    diffs: [
      { id: 'moon', x: 502, y: 80, r: 40, label: 'The moon filled in' },
      { id: 'gull', x: 330, y: 150, r: 34, label: 'An extra gull arrived' },
      { id: 'stripes', x: 92, y: 300, r: 44, label: 'Lighthouse stripes turned teal' },
      { id: 'window', x: 505, y: 347, r: 34, label: 'A cottage window went dark' },
      { id: 'sail', x: 302, y: 408, r: 40, label: 'The small sail changed colour' },
      { id: 'rowboat', x: 182, y: 472, r: 42, label: 'The rowboat vanished' },
      { id: 'buoy', x: 474, y: 472, r: 36, label: 'The buoy turned green' },
      { id: 'cat', x: 430, y: 512, r: 38, label: 'A cat appeared on the pier' },
    ],
  },
  {
    id: 'alpine', name: 'Alpine Village', blurb: 'Gondolas, a skater and one very bare snowman.',
    seed: 8841, paint: paintAlpine,
    diffs: [
      { id: 'flag', x: 312, y: 52, r: 34, label: 'The summit flag changed colour' },
      { id: 'gondola', x: 372, y: 240, r: 40, label: 'A gondola was repainted' },
      { id: 'pine', x: 100, y: 378, r: 40, label: 'A pine tree went missing' },
      { id: 'smoke', x: 170, y: 372, r: 42, label: 'The chimney stopped smoking' },
      { id: 'deer', x: 330, y: 412, r: 44, label: 'A deer stepped out' },
      { id: 'skater', x: 288, y: 478, r: 42, label: 'The skater left the lake' },
      { id: 'scarf', x: 532, y: 486, r: 40, label: 'The snowman lost its scarf' },
    ],
  },
  {
    id: 'garden', name: 'The Botanical Garden', blurb: 'A glasshouse, a fountain and a show-off peacock.',
    seed: 5177, paint: paintGarden,
    diffs: [
      { id: 'vane', x: 300, y: 188, r: 40, label: 'The weathervane swung round' },
      { id: 'butterfly', x: 478, y: 240, r: 36, label: 'A butterfly turned purple' },
      { id: 'topiary', x: 96, y: 378, r: 40, label: 'The topiary grew a point' },
      { id: 'jet', x: 300, y: 372, r: 44, label: 'The fountain lost its centre jet' },
      { id: 'duck', x: 114, y: 424, r: 32, label: 'A second duck joined the pond' },
      { id: 'peacock', x: 168, y: 408, r: 52, label: 'The peacock fanned its tail' },
      { id: 'parasol', x: 486, y: 382, r: 48, label: 'The parasol was taken away' },
      { id: 'bed', x: 452, y: 518, r: 52, label: 'A flower bed changed colour' },
    ],
  },
];
