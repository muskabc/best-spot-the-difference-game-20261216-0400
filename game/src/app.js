// app.js — Mirrorvale game engine and interface.
// Two canvases show the same scene painted plain (A) and with differences
// switched on (B). Clicking either picture marks a difference on both.
// Keyboard players move a crosshair with the arrows and mark with Enter.

import { W, H } from './paint.js';
import { SCENES_A } from './scenes-a.js';
import { SCENES_B } from './scenes-b.js';
import { sound } from './audio.js';

const SCENES = [...SCENES_A, ...SCENES_B];
const $ = (id) => document.getElementById(id);
const canvasA = $('canvas-a');
const canvasB = $('canvas-b');
const ctxA = canvasA.getContext('2d');
const ctxB = canvasB.getContext('2d');

/* ---------------- state ---------------- */

const state = {
  sceneIndex: 0,
  scene: null,
  found: new Set(),
  mistakes: 0,
  streak: 0,
  bestStreak: 0,
  score: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  startedAt: 0,
  elapsedBefore: 0, // ms banked before a pause
  penaltyMs: 0,
  playing: false,
  paused: false,
  finished: false,
  lens: false,
  mouse: { panel: null, x: 0, y: 0 },
  cross: { panel: 'a', x: W / 2, y: H / 2, visible: false },
  hint: null, // {x, y, until}
  marks: [], // animated rings {x, y, t0}
  misses: [], // red crosses {x, y, panel, t0}
  particles: [],
  messageTimer: 0,
};

// Off-screen renders of the two pictures (also the magnifier's source).
const pictureA = document.createElement('canvas');
const pictureB = document.createElement('canvas');
pictureA.width = pictureB.width = W;
pictureA.height = pictureB.height = H;

const progress = loadProgress();
function loadProgress() {
  try { return JSON.parse(localStorage.getItem('mirrorvale-progress') || '{}'); }
  catch { return {}; }
}
function saveProgress() {
  try { localStorage.setItem('mirrorvale-progress', JSON.stringify(progress)); } catch { /* private mode */ }
}

/* ---------------- scene setup ---------------- */

function paintPictures(scene) {
  scene.paint(pictureA.getContext('2d'), new Set());
  scene.paint(pictureB.getContext('2d'), new Set(scene.diffs.map((d) => d.id)));
}

function startScene(index, { keepMenuClosed = true } = {}) {
  state.sceneIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.scene = SCENES[state.sceneIndex];
  paintPictures(state.scene);
  state.found = new Set();
  state.mistakes = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.score = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.elapsedBefore = 0;
  state.penaltyMs = 0;
  state.startedAt = performance.now();
  state.playing = true;
  state.paused = false;
  state.finished = false;
  state.hint = null;
  state.marks = [];
  state.misses = [];
  state.particles = [];
  $('scene-name').textContent =
    `Scene ${state.sceneIndex + 1}/${SCENES.length} · ${state.scene.name} · ${state.scene.diffs.length} differences`;
  $('found-list').innerHTML = '';
  setMessage(`“${state.scene.name}” — ${state.scene.blurb}`);
  hideOverlays();
  if (!keepMenuClosed) showMenu();
  syncHud();
}

function elapsedMs() {
  if (!state.playing) return state.elapsedBefore + state.penaltyMs;
  const live = state.paused || state.finished ? 0 : performance.now() - state.startedAt;
  return state.elapsedBefore + live + state.penaltyMs;
}

function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/* ---------------- HUD ---------------- */

function setMessage(text, bad = false) {
  const el = $('message');
  el.textContent = text;
  el.classList.toggle('bad', bad);
}

function syncHud() {
  const total = state.scene ? state.scene.diffs.length : 0;
  const remain = total - state.found.size;
  $('remain-num').textContent = state.scene ? remain : '–';
  $('remain-pips').innerHTML = Array.from({ length: total },
    (_, i) => `<i class="${i < remain ? '' : 'off'}"></i>`).join('');
  $('stat-score').textContent = state.score;
  $('stat-streak').textContent = `×${state.streak}`;
  $('stat-miss').textContent = state.mistakes;
  $('hint-count').textContent = state.hintsLeft;
  $('btn-hint').disabled = state.hintsLeft <= 0 || !state.playing || state.finished;
  $('btn-lens').classList.toggle('on', state.lens);
  $('btn-sound').classList.toggle('on', sound.enabled);
}

function addFoundChip(diff) {
  const li = document.createElement('li');
  li.innerHTML = `<b>✓</b>${diff.label}`;
  $('found-list').appendChild(li);
}

/* ---------------- marking ---------------- */

const PRAISE = ['Sharp eye!', 'Got it!', 'There it is!', 'Nicely spotted!', 'The twins flinch…', 'Yes — that one!'];

function markAt(x, y, panel) {
  if (!state.playing || state.paused || state.finished) return;
  const hit = state.scene.diffs.find((d) =>
    !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    state.found.add(hit.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    state.marks.push({ x: hit.x, y: hit.y, t0: performance.now() });
    burst(hit.x, hit.y);
    addFoundChip(hit);
    sound.found(state.streak - 1);
    const remain = state.scene.diffs.length - state.found.size;
    setMessage(remain > 0
      ? `${PRAISE[Math.floor(Math.random() * PRAISE.length)]} ${hit.label}. +${gained} · ${remain} to go.`
      : `${hit.label}. That was the last one!`);
    if (state.hint && Math.hypot(state.hint.x - hit.x, state.hint.y - hit.y) < 90) state.hint = null;
    syncHud();
    if (remain === 0) finishScene();
  } else {
    // Clicking an already-found ring is forgiven; anything else costs time.
    const already = state.scene.diffs.some((d) =>
      state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
    if (already) { setMessage('Already marked — keep hunting.'); return; }
    state.mistakes += 1;
    state.streak = 0;
    state.penaltyMs += 5000;
    state.score = Math.max(0, state.score - 30);
    state.misses.push({ x, y, panel, t0: performance.now() });
    sound.miss();
    const el = panel === 'a' ? $('panel-a') : $('panel-b');
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
    setMessage('No difference there — 5 seconds added.', true);
    syncHud();
  }
}

function burst(x, y) {
  const colors = ['#ffd97a', '#4fd1c5', '#ff9db0', '#ffffff'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 130;
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
      t0: performance.now(), life: 620 + Math.random() * 380,
      color: colors[i % colors.length], size: 2 + Math.random() * 3,
    });
  }
}

function useHint() {
  if (!state.playing || state.paused || state.finished || state.hintsLeft <= 0) return;
  const left = state.scene.diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  const target = left[Math.floor(Math.random() * left.length)];
  // Point at the neighbourhood, not the exact spot.
  const a = Math.random() * Math.PI * 2, off = 26 + Math.random() * 30;
  state.hint = {
    x: Math.min(W - 60, Math.max(60, target.x + Math.cos(a) * off)),
    y: Math.min(H - 60, Math.max(60, target.y + Math.sin(a) * off)),
    until: performance.now() + 4200,
  };
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 60);
  sound.hint();
  setMessage('A shimmer gathers near one of the hiding places… (−60)');
  syncHud();
}

function starsFor(ms, mistakes, hints) {
  const par = state.scene.diffs.length * 14000;
  if (ms <= par && mistakes <= 1 && hints === 0) return 3;
  if (ms <= par * 1.9 && mistakes <= 4) return 2;
  return 1;
}

function finishScene() {
  state.finished = true;
  state.elapsedBefore = elapsedMs() - state.penaltyMs;
  const ms = elapsedMs();
  const timeBonus = Math.max(0, Math.round((state.scene.diffs.length * 20000 - ms) / 100));
  state.score += timeBonus;
  const stars = starsFor(ms, state.mistakes, state.hintsUsed);
  const prev = progress[state.scene.id] || {};
  progress[state.scene.id] = {
    stars: Math.max(prev.stars || 0, stars),
    bestMs: prev.bestMs ? Math.min(prev.bestMs, ms) : ms,
    bestScore: Math.max(prev.bestScore || 0, state.score),
  };
  saveProgress();
  sound.win();
  $('win-stars').innerHTML = '★'.repeat(stars) + `<span class="dim">${'★'.repeat(3 - stars)}</span>`;
  $('win-title').textContent = `${state.scene.name} — solved!`;
  $('win-detail').textContent = stars === 3
    ? 'A flawless pair of eyes. The twins bow to you.'
    : stars === 2 ? 'Well hunted. A cleaner run earns the third star.'
      : 'Every difference found. Speed and accuracy earn more stars.';
  $('win-rows').innerHTML = `
    <dt>Time</dt><dd>${fmtTime(ms)}</dd>
    <dt>Differences</dt><dd>${state.scene.diffs.length} / ${state.scene.diffs.length}</dd>
    <dt>Mistakes</dt><dd>${state.mistakes}</dd>
    <dt>Best streak</dt><dd>×${state.bestStreak}</dd>
    <dt>Time bonus</dt><dd>+${timeBonus}</dd>
    <dt>Score</dt><dd>${state.score}</dd>`;
  $('btn-next').textContent = state.sceneIndex === SCENES.length - 1 ? 'Back to scenes' : 'Next scene →';
  setTimeout(() => { if (state.finished) $('overlay-win').classList.remove('hidden'); }, 850);
  syncHud();
}

/* ---------------- rendering ---------------- */

function drawPanel(ctx, picture, panel, now) {
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(picture, 0, 0);

  // hint shimmer
  if (state.hint && now < state.hint.until) {
    const pulse = 62 + Math.sin(now / 190) * 12;
    const fade = Math.min(1, (state.hint.until - now) / 700);
    ctx.save();
    ctx.globalAlpha = 0.85 * fade;
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 3.4;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -now / 28;
    ctx.beginPath(); ctx.arc(state.hint.x, state.hint.y, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,217,122,.12)';
    ctx.beginPath(); ctx.arc(state.hint.x, state.hint.y, pulse, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // found rings on BOTH pictures
  for (const d of state.scene.diffs) {
    if (!state.found.has(d.id)) continue;
    const mark = state.marks.find((m) => m.x === d.x && m.y === d.y);
    const age = mark ? now - mark.t0 : 9999;
    const pop = age < 380 ? 1 + Math.sin((age / 380) * Math.PI) * 0.45 : 1;
    const rr = Math.max(26, d.r * 0.82) * pop;
    ctx.save();
    ctx.strokeStyle = 'rgba(20,40,36,.55)';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(d.x, d.y, rr, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#2fe8c8';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(d.x, d.y, rr, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#2fe8c8';
    ctx.beginPath(); ctx.arc(d.x, d.y - rr, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0c2a24';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✓', d.x, d.y - rr + 0.5);
    ctx.restore();
  }

  // miss crosses (only on the picture that was clicked)
  state.misses = state.misses.filter((m) => now - m.t0 < 650);
  for (const m of state.misses) {
    if (m.panel !== panel) continue;
    const a = 1 - (now - m.t0) / 650;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#ff5a5a';
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke();
    ctx.restore();
  }

  // particles (both panels, so the celebration mirrors)
  state.particles = state.particles.filter((p) => now - p.t0 < p.life);
  for (const p of state.particles) {
    const t = (now - p.t0) / 1000;
    ctx.save();
    ctx.globalAlpha = 1 - (now - p.t0) / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * t, p.y + p.vy * t + 190 * t * t, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // keyboard crosshair
  if (state.cross.visible && state.cross.panel === panel && state.playing && !state.finished) {
    const { x, y } = state.cross;
    ctx.save();
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 30, y); ctx.lineTo(x - 11, y);
    ctx.moveTo(x + 11, y); ctx.lineTo(x + 30, y);
    ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 11);
    ctx.moveTo(x, y + 11); ctx.lineTo(x, y + 30);
    ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // magnifying lens
  if (state.lens && state.mouse.panel === panel && state.playing && !state.paused) {
    const { x, y } = state.mouse;
    const R = 92, zoom = 2.1;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(picture, x - R / zoom, y - R / zoom, (2 * R) / zoom, (2 * R) / zoom,
      x - R, y - R, 2 * R, 2 * R);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = '#e8b34b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,12,6,.6)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, y, R + 3.4, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + R * 0.72, y + R * 0.72);
    ctx.lineTo(x + R * 0.72 + 40, y + R * 0.72 + 40);
    ctx.stroke();
    ctx.restore();
  }

  if (state.paused) {
    ctx.fillStyle = 'rgba(18,13,9,.88)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#b9ab8f';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('— covered —', W / 2, H / 2);
  }
}

let lastHudSecond = -1;
function frame(now) {
  if (state.scene) {
    drawPanel(ctxA, pictureA, 'a', now);
    drawPanel(ctxB, pictureB, 'b', now);
    const sec = Math.floor(elapsedMs() / 1000);
    if (sec !== lastHudSecond) {
      lastHudSecond = sec;
      $('stat-time').textContent = fmtTime(elapsedMs());
    }
  }
  requestAnimationFrame(frame);
}

/* ---------------- input ---------------- */

function canvasPos(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

for (const [canvas, panel] of [[canvasA, 'a'], [canvasB, 'b']]) {
  canvas.addEventListener('pointermove', (e) => {
    const p = canvasPos(e, canvas);
    state.mouse = { panel, x: p.x, y: p.y };
  });
  canvas.addEventListener('pointerleave', () => {
    if (state.mouse.panel === panel) state.mouse.panel = null;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = canvasPos(e, canvas);
    state.cross = { panel, x: p.x, y: p.y, visible: false };
    markAt(p.x, p.y, panel);
  });
}

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'escape') {
    if (!$('overlay-menu').classList.contains('hidden')) hideOverlays();
    else showMenu();
    return;
  }
  if (key === 'h') { useHint(); return; }
  if (key === 'l') { toggleLens(); return; }
  if (key === 's') { sound.toggle(); syncHud(); return; }
  if (key === 'p') { togglePause(); return; }
  if (key === 'tab') {
    e.preventDefault();
    state.cross.panel = state.cross.panel === 'a' ? 'b' : 'a';
    state.cross.visible = true;
    return;
  }
  const step = e.shiftKey ? 34 : 13;
  const moves = {
    arrowleft: [-step, 0], arrowright: [step, 0],
    arrowup: [0, -step], arrowdown: [0, step],
    a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step],
  };
  if (key === 's' && moves[key]) { /* s is sound, handled above */ }
  if (moves[key] && key !== 's') {
    e.preventDefault();
    state.cross.visible = true;
    state.cross.x = Math.min(W - 8, Math.max(8, state.cross.x + moves[key][0]));
    state.cross.y = Math.min(H - 8, Math.max(8, state.cross.y + moves[key][1]));
    return;
  }
  if ((key === 'enter' || key === ' ') && state.cross.visible) {
    e.preventDefault();
    markAt(state.cross.x, state.cross.y, state.cross.panel);
  }
});

function toggleLens() {
  state.lens = !state.lens;
  sound.click();
  setMessage(state.lens ? 'Lens on — hover a picture to inspect it up close.' : 'Lens put away.');
  syncHud();
}

function togglePause(force) {
  if (!state.playing || state.finished) return;
  const next = force !== undefined ? force : !state.paused;
  if (next === state.paused) return;
  if (next) {
    state.elapsedBefore += performance.now() - state.startedAt;
    state.paused = true;
    $('overlay-pause').classList.remove('hidden');
  } else {
    state.startedAt = performance.now();
    state.paused = false;
    $('overlay-pause').classList.add('hidden');
  }
}

/* ---------------- overlays / menu ---------------- */

function hideOverlays() {
  for (const id of ['overlay-menu', 'overlay-win', 'overlay-pause']) $(id).classList.add('hidden');
}

function buildMenu() {
  const grid = $('scene-grid');
  grid.innerHTML = '';
  SCENES.forEach((scene, i) => {
    const card = document.createElement('button');
    card.className = 'scene-card';
    const thumb = document.createElement('canvas');
    thumb.width = 300; thumb.height = 280;
    const tctx = thumb.getContext('2d');
    tctx.scale(0.5, 0.5);
    scene.paint(tctx, new Set(scene.diffs.map((d) => d.id)));
    const saved = progress[scene.id] || {};
    const stars = saved.stars || 0;
    card.appendChild(thumb);
    const meta = document.createElement('div');
    meta.innerHTML = `<h3>${i + 1}. ${scene.name}</h3><p>${scene.blurb}</p>
      <div class="scene-meta"><span>${scene.diffs.length} differences</span>
      <span class="stars">${'★'.repeat(stars)}<span class="dim">${'★'.repeat(3 - stars)}</span></span></div>`;
    card.appendChild(meta);
    card.addEventListener('click', () => { sound.click(); startScene(i); });
    grid.appendChild(card);
  });
}

function showMenu() {
  buildMenu();
  $('overlay-win').classList.add('hidden');
  $('overlay-menu').classList.remove('hidden');
}

$('btn-hint').addEventListener('click', useHint);
$('btn-lens').addEventListener('click', toggleLens);
$('btn-sound').addEventListener('click', () => { sound.toggle(); syncHud(); });
$('btn-pause').addEventListener('click', () => togglePause());
$('btn-menu').addEventListener('click', () => { sound.click(); showMenu(); });
$('btn-resume').addEventListener('click', () => togglePause(false));
$('btn-quit').addEventListener('click', () => { togglePause(false); showMenu(); });
$('btn-replay').addEventListener('click', () => startScene(state.sceneIndex));
$('btn-next').addEventListener('click', () => {
  if (state.sceneIndex === SCENES.length - 1) { hideOverlays(); showMenu(); }
  else startScene(state.sceneIndex + 1);
});

/* ---------------- screenshot presets ----------------
   ?shot=cover|hint|menu|win stages a real, playable state for the
   entry screenshots: genuine marks, counters and overlays.          */

function stageShot(name) {
  if (name === 'cover') {
    startScene(0);
    for (const id of ['moon', 'stripes', 'sail']) {
      const d = state.scene.diffs.find((x) => x.id === id);
      state.found.add(id);
      state.marks.push({ x: d.x, y: d.y, t0: performance.now() - 5000 });
      addFoundChip(d);
    }
    state.score = 375; state.streak = 3; state.bestStreak = 3;
    state.elapsedBefore = 47000; state.startedAt = performance.now();
    setMessage('Sharp eye! The small sail changed colour. +150 · 5 to go.');
    syncHud();
  } else if (name === 'hint') {
    startScene(2);
    for (const id of ['vane', 'duck']) {
      const d = state.scene.diffs.find((x) => x.id === id);
      state.found.add(id);
      state.marks.push({ x: d.x, y: d.y, t0: performance.now() - 5000 });
      addFoundChip(d);
    }
    state.score = 190; state.streak = 2; state.bestStreak = 2;
    state.hintsLeft = 2; state.hintsUsed = 1;
    state.elapsedBefore = 83000; state.startedAt = performance.now();
    state.hint = { x: 196, y: 424, until: performance.now() + 600000 };
    state.lens = true;
    state.mouse = { panel: 'b', x: 452, y: 392 };
    setMessage('A shimmer gathers near one of the hiding places… (−60)');
    syncHud();
  } else if (name === 'menu') {
    startScene(1);
    progress.harbour = { stars: 3 }; progress.alpine = { stars: 2 }; progress.garden = { stars: 1 };
    showMenu();
  } else if (name === 'win') {
    startScene(3);
    for (const d of state.scene.diffs) {
      state.found.add(d.id);
      state.marks.push({ x: d.x, y: d.y, t0: performance.now() - 5000 });
      addFoundChip(d);
    }
    state.streak = 7; state.bestStreak = 7; state.mistakes = 1;
    state.score = 1025;
    state.elapsedBefore = 64000; state.startedAt = performance.now();
    state.playing = true;
    finishScene();
    $('overlay-win').classList.remove('hidden');
  }
}

/* ---------------- boot ---------------- */

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) stageShot(shot);
else {
  startScene(0);
  showMenu();
}
requestAnimationFrame(frame);
