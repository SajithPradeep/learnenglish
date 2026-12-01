(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
const rand = a => a[Math.floor(Math.random() * a.length)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const COLORS = ['#ff6b6b', '#ff9f43', '#ffc107', '#37d67a', '#3db5ff', '#7b5cff', '#ff6fae'];

/* ------------------------------------------------------------ state */
const KEY = 'abc-buddies-v1';
const state = { stars: {}, music: true, voice: true, pops: 0, run: 0, bestRun: 0, streak: 0, lastDay: '', badges: {} };
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
const starsOf = l => state.stars[l.id] || 0;
const isUnlocked = i => i === 0 || starsOf(LEVELS[i - 1]) > 0;
const totalStars = () => LEVELS.reduce((a, l) => a + starsOf(l), 0);
const doneIn = w => LEVELS.filter(l => l.world === w && starsOf(l) > 0).length;
const countIn = w => LEVELS.filter(l => l.world === w).length;
function rankFor(total) {
  let i = 0; RANKS.forEach((r, k) => { if (total >= r.at) i = k; });
  const r = RANKS[i], n = RANKS[i + 1];
  return { i, r, n, pct: n ? (total - r.at) / (n.at - r.at) : 1 };
}
const BADGES = [
  { id: 'first', icon: '🌱', name: 'First Steps', desc: 'Finish a level', ok: () => LEVELS.some(l => starsOf(l)) },
  { id: 'five', icon: '🖐️', name: 'High Five', desc: 'Finish 5 levels', ok: () => LEVELS.filter(l => starsOf(l)).length >= 5 },
  { id: 'abc', icon: '🔤', name: 'ABC Master', desc: 'All big letters', ok: () => doneIn('upper') === countIn('upper') },
  { id: 'small', icon: '🏝️', name: 'Beach Pro', desc: 'All little letters', ok: () => doneIn('lower') === countIn('lower') },
  { id: 'word', icon: '📚', name: 'First Word', desc: 'Spell a word', ok: () => doneIn('words') >= 1 },
  { id: 'wizard', icon: '🧙', name: 'Word Wizard', desc: 'Spell every word', ok: () => doneIn('words') === countIn('words') },
  { id: 'perfect', icon: '💎', name: 'Perfect 5', desc: '5 levels in a row with 3 stars', ok: () => state.bestRun >= 5 },
  { id: 'pop', icon: '🎈', name: 'Balloon Buster', desc: 'Pop 25 balloons', ok: () => state.pops >= 25 },
];
function checkBadges() {
  const fresh = BADGES.filter(b => !state.badges[b.id] && b.ok());
  fresh.forEach(b => { state.badges[b.id] = 1; });
  if (fresh.length) save();
  return fresh;
}

/* ------------------------------------------------------------ decor & fx */
function buildDecor() {
  const bg = $('#bg');
  for (let i = 0; i < 5; i++) {
    const c = document.createElement('div'); c.className = 'cloud';
    c.style.top = (6 + Math.random() * 60) + 'vh'; c.style.animationDuration = (50 + Math.random() * 50) + 's';
    c.style.animationDelay = (-Math.random() * 80) + 's'; c.style.transform = `scale(${0.7 + Math.random() * 0.8})`; bg.appendChild(c);
  }
  for (let i = 0; i < 14; i++) {
    const f = document.createElement('div'); f.className = 'float';
    f.textContent = rand('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split(''));
    f.style.left = Math.random() * 100 + 'vw'; f.style.fontSize = (30 + Math.random() * 50) + 'px';
    f.style.animationDuration = (22 + Math.random() * 25) + 's'; f.style.animationDelay = (-Math.random() * 40) + 's'; bg.appendChild(f);
  }
  const logo = $('#logo'); logo.innerHTML = '';
  'ABC Buddies'.split('').forEach((ch, i) => {
    const s = document.createElement('span');
    if (ch === ' ') { s.className = 'sp'; } else { s.textContent = ch; s.style.setProperty('--c', COLORS[i % COLORS.length]); }
    s.style.setProperty('--d', (i * 0.12) + 's'); logo.appendChild(s);
  });
}
const fx = $('#fx');
function spark(x, y, emoji) {
  const s = document.createElement('span'); s.className = 'spark'; s.textContent = emoji || rand(['✨', '⭐', '💫', '🌟']);
  s.style.left = x + 'px'; s.style.top = y + 'px';
  s.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px'); s.style.setProperty('--dy', (Math.random() * 60 - 10) + 'px');
  fx.appendChild(s); setTimeout(() => s.remove(), 850);
}
function burst(x, y, n = 12) {
  for (let i = 0; i < n; i++) {
    const b = document.createElement('i'); b.className = 'bit'; const a = Math.random() * 6.28, d = 30 + Math.random() * 50;
    b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.setProperty('--c', rand(COLORS));
    b.style.setProperty('--dx', Math.cos(a) * d + 'px'); b.style.setProperty('--dy', Math.sin(a) * d + 'px');
    fx.appendChild(b); setTimeout(() => b.remove(), 650);
  }
}
function confetti(n = 44) {
  const items = ['⭐', '🎈', '🎉', '✨', '🌟', '🍭', '🎊', '🦄'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'); s.className = 'confetti'; s.textContent = rand(items);
    s.style.left = Math.random() * 100 + 'vw'; s.style.animationDuration = 2 + Math.random() * 2 + 's'; s.style.animationDelay = Math.random() * 0.6 + 's';
    fx.appendChild(s); setTimeout(() => s.remove(), 4800);
  }
}
let toastTimer;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200); }

/* ------------------------------------------------------------ screens */
const SCREEN_ZONE = { home: 'home', map: 'map', level: 'level', game: 'other', book: 'other' };
function show(id) {
  ['home', 'map', 'level', 'game', 'book'].forEach(s => { $('#' + s).hidden = s !== id; });
  Mascot.setScreen(SCREEN_ZONE[id]);
}
function refreshToggles() {
  ['musicBtn', 'musicBtn2'].forEach(id => $('#' + id).classList.toggle('off', !state.music));
  ['voiceBtn', 'voiceBtn2'].forEach(id => $('#' + id).classList.toggle('off', !state.voice));
}

/* ------------------------------------------------------------ map */
let curWorld = 'upper';
function renderMap() {
  const total = totalStars(), rk = rankFor(total);
  $('#rankIcon').textContent = rk.r.icon; $('#rankName').textContent = rk.r.name; $('#rankName').title = rk.n ? `${rk.n.at - total} more ⭐ to ${rk.n.name}` : 'Top rank!';
  $('#rankBar').style.width = Math.round(rk.pct * 100) + '%';
  $('#starsChip').textContent = '⭐ ' + total;
  $('#streakChip').hidden = state.streak < 2; $('#streakChip').textContent = '🔥 ' + state.streak;

  const tabs = $('#tabs'); tabs.innerHTML = '';
  WORLDS.forEach(w => {
    const first = LEVELS.find(l => l.world === w.id), locked = !isUnlocked(first.index);
    const b = document.createElement('button'); b.className = 'tab' + (w.id === curWorld ? ' sel' : '') + (locked ? ' locked' : '');
    b.innerHTML = `${w.icon} ${w.short}<small>${doneIn(w.id)}/${countIn(w.id)}</small>`;
    b.onclick = () => { if (locked) { Sound.boing(); toast('Finish the world before to unlock ' + w.name + ' 🔒'); return; } Sound.pop(); curWorld = w.id; renderMap(); };
    tabs.appendChild(b);
  });

  const host = $('#levels'); host.innerHTML = '';
  const w = WORLDS.find(x => x.id === curWorld);
  const h = document.createElement('h3'); h.textContent = `${w.icon} ${w.name} – ${w.blurb}`; host.appendChild(h);
  const grid = document.createElement('div'); grid.className = 'grid' + (w.id === 'words' ? ' words' : ''); host.appendChild(grid);
  let nextMarked = false, n = 0;
  LEVELS.filter(l => l.world === curWorld).forEach(l => {
    const unlocked = isUnlocked(l.index), st = starsOf(l);
    const b = document.createElement('button'); b.className = 'card'; b.style.setProperty('--c', COLORS[n % COLORS.length]); b.style.setProperty('--d', (n * 0.03) + 's'); n++;
    if (!unlocked) b.classList.add('locked'); else if (!st && !nextMarked) { b.classList.add('next'); nextMarked = true; }
    b.innerHTML = `<span class="ch">${l.world === 'words' ? l.title : l.title}</span>${st ? `<span class="em">${l.emoji}</span>` : ''}<span class="st">${unlocked ? '⭐'.repeat(st) + '☆'.repeat(3 - st) : ''}</span>`;
    b.setAttribute('aria-label', l.title + (unlocked ? '' : ' locked'));
    b.onclick = () => {
      if (!unlocked) { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 400); Sound.boing(); Mascot.oops(); Mascot.say('Finish the one before to unlock this! 🔒'); return; }
      Sound.pop(); openLevel(l.index);
    };
    grid.appendChild(b);
  });
}
function autoWorld() {
  const next = LEVELS.find((l, i) => isUnlocked(i) && !starsOf(l));
  curWorld = next ? next.world : 'words';
}

/* ------------------------------------------------------------ level */
let tok = 0;          // cancels stale async flows
let S = null;         // level session  {lv, g (glyph index), slips}
let cur = null;       // current glyph runtime
const board = $('#board');

function openLevel(i) {
  const lv = LEVELS[i], my = ++tok;
  Voice.cancel(); Mascot.quiet();
  show('level'); $('#done').hidden = true;
  S = { lv, g: 0, slips: 0 };
  $('#levelTitle').textContent = lv.world === 'words' ? `Word: ${lv.title}` : lv.world === 'upper' ? `Big ${lv.title}` : `Little ${lv.title}`;
  $('#wordEmoji').textContent = lv.emoji;
  if (lv.world === 'words') { $('#wordMain').textContent = lv.title; $('#wordSub').textContent = 'Trace each letter!'; }
  else { $('#wordMain').textContent = `${lv.title} is for ${lv.word}`; $('#wordSub').textContent = lv.world === 'upper' ? 'Big letter' : 'Little letter'; }
  const strip = $('#strip'); strip.hidden = lv.world !== 'words'; strip.innerHTML = '';
  if (lv.world === 'words') lv.glyphs.forEach(g => { const s = document.createElement('span'); s.textContent = g; strip.appendChild(s); });
  runGlyph(my, true);
}

async function runGlyph(my, first) {
  const lv = S.lv, g = lv.glyphs[S.g];
  buildBoard(g);
  [...$('#strip').children].forEach((s, k) => { s.classList.toggle('cur', k === S.g); });
  cur.busy = true;
  if (first) { await sleep(400); if (tok !== my) return; await Mascot.say(introLine(lv), { hold: 800 }); if (tok !== my) return; }
  else { await sleep(200); if (tok !== my) return; }
  await demo(my, first ? 1 : 1.7); if (tok !== my) return;
  startTracing();
  if (first) Mascot.say(lv.world === 'words' ? `Now you spell it! Start with ${SPOKEN[g]}.` : 'Now you try! Follow the dots!');
  else Mascot.say(`Now ${SPOKEN[g]}!`);
}

function pathD(pts) { return 'M' + pts.map(p => p[0] + ' ' + p[1]).join('L'); }
function el(name, attrs, parent) { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

function buildBoard(ch) {
  board.innerHTML = ''; board.setAttribute('viewBox', '0 0 100 100');
  el('line', { x1: 4, x2: 96, y1: 18, y2: 18, stroke: '#b9e1ff', 'stroke-width': .8 }, board);
  el('line', { x1: 4, x2: 96, y1: 42, y2: 42, stroke: '#d9e9ff', 'stroke-width': .7, 'stroke-dasharray': '2.5 2.5' }, board);
  el('line', { x1: 4, x2: 96, y1: 72, y2: 72, stroke: '#ffbcbc', 'stroke-width': 1 }, board);
  const gBg = el('g', {}, board), gFill = el('g', {}, board), gDots = el('g', {}, board), gBadge = el('g', {}, board), gTop = el('g', {}, board);
  const SW = 7.5;
  const seen = [];
  const strokes = STROKES[ch].map((pts, si) => {
    const d = pathD(pts), color = COLORS[(si * 2 + ch.charCodeAt(0)) % COLORS.length];
    el('path', { d, fill: 'none', stroke: '#e9e4ff', 'stroke-width': SW, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gBg);
    const fill = el('path', { d, fill: 'none', stroke: color, 'stroke-width': SW, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gFill);
    const len = fill.getTotalLength(); fill.style.strokeDasharray = len; fill.style.strokeDashoffset = len;
    el('path', { d, fill: 'none', stroke: '#3a2c7a', 'stroke-width': 1.6, 'stroke-dasharray': '0.1 3.4', 'stroke-linecap': 'round' }, gDots);
    let badge = null;
    if (STROKES[ch].length > 1) {
      let [bx, by] = pts[0]; while (seen.some(s => dist(s, [bx, by]) < 5)) { bx += 5; by -= 3; } seen.push([bx, by]);
      badge = el('g', {}, gBadge);
      el('circle', { cx: bx, cy: by, r: 4, fill: color, stroke: '#fff', 'stroke-width': 1 }, badge);
      el('text', { x: bx, y: by + 1.7, 'text-anchor': 'middle', 'font-size': 5.2, 'font-weight': 700, fill: '#fff', 'font-family': 'Fredoka, sans-serif' }, badge).textContent = si + 1;
    }
    return { pts, fill, len, color, badge, n: pts.length };
  });
  const trail = el('path', { d: '', fill: 'none', stroke: '#33265f', 'stroke-opacity': .18, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gTop);
  const marker = el('circle', { r: 4, fill: '#fff', stroke: '#ff9f43', 'stroke-width': 2, class: 'marker' }, gTop);
  const pen = el('circle', { r: 3.6, fill: '#ff9f43', stroke: '#fff', 'stroke-width': 1.2, opacity: 0 }, gTop);
  cur = { ch, strokes, trail, marker, pen, si: 0, p: 0, drawing: false, last: null, busy: true, done: false, slips: 0, wasOn: true, offTicks: 0, hinted: false, raw: [], sparkAt: 0 };
  placeMarker();
}
function placeMarker() {
  if (!cur || cur.done) { cur && cur.marker.setAttribute('opacity', 0); return; }
  const q = cur.strokes[cur.si].pts[cur.p];
  cur.marker.setAttribute('cx', q[0]); cur.marker.setAttribute('cy', q[1]); cur.marker.setAttribute('opacity', cur.busy ? 0 : 1);
}
function setProgress(si, p) { const s = cur.strokes[si]; s.fill.style.strokeDashoffset = s.len * (1 - Math.min(1, p / (s.n - 1))); }
function resetTracing() {
  cur.strokes.forEach((s, i) => { setProgress(i, 0); if (s.badge) s.badge.style.display = ''; });
  Object.assign(cur, { si: 0, p: 0, drawing: false, done: false, wasOn: true, offTicks: 0, hinted: false, raw: [] });
  cur.trail.setAttribute('d', '');
}
function startTracing() { if (!cur) return; resetTracing(); cur.busy = false; placeMarker(); }

async function demo(my, speed = 1) {
  const c = cur; c.busy = true; c.marker.setAttribute('opacity', 0); resetTracing(); c.busy = true;
  c.pen.setAttribute('opacity', 1);
  for (let si = 0; si < c.strokes.length; si++) {
    const s = c.strokes[si], dur = Math.max(900, s.len * 34) / speed, t0 = performance.now();
    await new Promise(res => {
      const frame = now => {
        if (tok !== my || cur !== c) return res();
        const t = Math.min(1, (now - t0) / dur), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        s.fill.style.strokeDashoffset = s.len * (1 - e);
        const pt = s.fill.getPointAtLength(s.len * e); c.pen.setAttribute('cx', pt.x); c.pen.setAttribute('cy', pt.y);
        if (Math.random() < 0.35) { const r = board.getBoundingClientRect(), v = 100; spark(r.left + pt.x / v * r.width, r.top + pt.y / v * r.height); }
        t < 1 ? requestAnimationFrame(frame) : res();
      };
      requestAnimationFrame(frame);
    });
    if (tok !== my || cur !== c) return;
    Sound.ding(si); await sleep(200 / speed);
  }
  c.pen.setAttribute('opacity', 0); await sleep(450 / speed);
  if (tok !== my || cur !== c) return;
  c.strokes.forEach((s, i) => setProgress(i, 0));
}

/* tracing input */
function toSvg(e) {
  const r = board.getBoundingClientRect(), sc = Math.min(r.width / 100, r.height / 100);
  return [(e.clientX - (r.left + (r.width - 100 * sc) / 2)) / sc, (e.clientY - (r.top + (r.height - 100 * sc) / 2)) / sc];
}
const TOL = 9.5, WINDOW = 26;
const endIdx = n => (n <= 10 ? 1 : n - 6);   // tiny dots finish on a tap; other strokes need to get close to the end
board.addEventListener('pointerdown', e => {
  if (!cur) return; e.preventDefault();
  if (cur.busy) { skipIntro(); return; }
  if (cur.done) return;
  const q = toSvg(e);
  if (dist(q, cur.strokes[cur.si].pts[cur.p]) < TOL * 1.9) {
    cur.drawing = true; cur.last = q; cur.raw = [q]; cur.marker.setAttribute('opacity', 0);
    try { board.setPointerCapture(e.pointerId); } catch (_) {}
    advance(q);   // a tap is enough for the dot on i and j
  } else {
    cur.marker.setAttribute('opacity', 1); Sound.boing();
    board.classList.remove('shake'); void board.getBoundingClientRect(); board.classList.add('shake');
    Mascot.say(cur.p === 0 ? 'Start at the bouncing circle!' : 'Start where you stopped!', { hold: 900 });
  }
});
board.addEventListener('pointermove', e => {
  if (!cur || !cur.drawing) return; e.preventDefault();
  const q = toSvg(e), a = cur.last, n = Math.max(1, Math.ceil(dist(a, q) / (TOL / 3)));
  for (let j = 1; j <= n && cur && cur.drawing; j++) advance([a[0] + (q[0] - a[0]) * j / n, a[1] + (q[1] - a[1]) * j / n]);
  if (!cur) return;
  cur.last = q; cur.raw.push(q); if (cur.raw.length > 100) cur.raw.shift(); cur.trail.setAttribute('d', pathD(cur.raw));
  const now = performance.now(); if (now - cur.sparkAt > 45) { cur.sparkAt = now; spark(e.clientX, e.clientY); }
});
const endDraw = () => { if (!cur || !cur.drawing) return; cur.drawing = false; cur.raw = []; cur.trail.setAttribute('d', ''); if (!cur.done) { cur.marker.setAttribute('opacity', 1); placeMarker(); } };
board.addEventListener('pointerup', endDraw); board.addEventListener('pointercancel', endDraw); board.addEventListener('pointerleave', endDraw);
function skipIntro() { tok++; Voice.cancel(); startTracing(); }

function advance(q) {
  const c = cur, s = c.strokes[c.si];
  let best = -1, bd = 1e9; const hi = Math.min(s.n - 1, c.p + WINDOW);
  for (let i = c.p; i <= hi; i++) { const d = dist(q, s.pts[i]); if (d < bd) { bd = d; best = i; } }
  if (bd <= TOL) {
    c.offTicks = 0; c.wasOn = true;
    if (best > c.p) { c.p = best; setProgress(c.si, c.p); if (c.p >= endIdx(s.n)) completeStroke(); }
  } else {
    if (c.wasOn) { c.slips++; S.slips++; c.wasOn = false; }
    if (++c.offTicks > 22 && !c.hinted) { c.hinted = true; Mascot.oops(); Mascot.say(rand(['Follow the dots!', 'Oopsie! Back to the dots!']), { hold: 900 }); c.marker.setAttribute('opacity', 1); placeMarker(); }
  }
}
function completeStroke() {
  const c = cur; c.drawing = false; c.raw = []; c.trail.setAttribute('d', '');
  setProgress(c.si, c.strokes[c.si].n);
  const s = c.strokes[c.si]; if (s.badge) s.badge.style.display = 'none';
  const r = board.getBoundingClientRect(), end = s.pts[s.n - 1]; burst(r.left + end[0] / 100 * r.width, r.top + end[1] / 100 * r.height);
  Sound.ding(c.si + 1);
  c.si++; c.p = 0; c.hinted = false; c.offTicks = 0;
  if (c.si >= c.strokes.length) { glyphDone(); return; }
  Mascot.mood('cheer', 900); Mascot.say(rand(PRAISE), { hold: 600 });
  placeMarker(); c.marker.setAttribute('opacity', 1);
}
function glyphDone() {
  const c = cur; c.done = true; c.marker.setAttribute('opacity', 0);
  const lv = S.lv;
  if (S.g < lv.glyphs.length - 1) {
    const chips = $('#strip').children; chips[S.g].classList.remove('cur'); chips[S.g].classList.add('ok');
    Sound.star(S.g); confetti(10); Mascot.mood('cheer', 900); Mascot.say(`${rand(PRAISE)}`, { hold: 500 });
    S.g++; const my = ++tok; setTimeout(() => { if (tok === my) runGlyph(my, false); }, 1200);
    return;
  }
  if (lv.world === 'words') { const chips = $('#strip').children; chips[S.g].classList.remove('cur'); chips[S.g].classList.add('ok'); }
  finishLevel();
}

function finishLevel() {
  const lv = S.lv, stars = S.slips <= 1 ? 3 : S.slips <= 5 ? 2 : 1, before = rankFor(totalStars()).i;
  const first = !starsOf(lv);
  state.stars[lv.id] = Math.max(starsOf(lv), stars);
  state.run = stars === 3 ? state.run + 1 : 0; state.bestRun = Math.max(state.bestRun, state.run); save();
  const rk = rankFor(totalStars()), newBadges = checkBadges();
  Sound.fanfare(); confetti(); Mascot.center(); Mascot.cheer();
  const line = stars === 3 ? rand(['Perfect! You are a star!', 'Three stars! Wow!', 'Amazing! Perfect!']) : rand(['Well done!', 'Great job!', 'You did it!']);
  Mascot.say(line + (first ? ' You got a new sticker!' : ''), { hold: 3000 });
  setTimeout(() => {
    $('#doneStars').innerHTML = [0, 1, 2].map(k => `<span style="--d:${k * 0.25}s">${k < stars ? '⭐' : '☆'}</span>`).join('');
    for (let k = 0; k < stars; k++) setTimeout(() => Sound.star(k), 200 + k * 250);
    $('#doneSticker').innerHTML = `${lv.sticker}<small>${first ? 'NEW STICKER!' : 'Sticker'}</small>`;
    $('#doneTitle').textContent = stars === 3 ? 'Perfect!' : 'Well done!';
    $('#doneText').textContent = lv.world === 'words' ? `You can spell “${lv.title}”!` : `You can write ${lv.title}!`;
    $('#next').hidden = lv.index >= LEVELS.length - 1;
    $('#done').hidden = false;
  }, 900);
  if (rk.i > before) setTimeout(() => toast(`Rank up! ${rk.r.icon} ${rk.r.name}`), 2200);
  newBadges.forEach((b, k) => setTimeout(() => toast(`New badge! ${b.icon} ${b.name}`), 3600 + k * 3300));
}

/* ------------------------------------------------------------ pop game */
const G = { round: 0, score: 0, target: '', open: false, my: 0, locked: false };
function letterPool() {
  const done = LEVELS.filter(l => l.world !== 'words' && starsOf(l)).map(l => l.glyphs[0]);
  const base = done.length >= 4 ? done : 'ABCDEFabcdef'.split('');
  return base;
}
function openGame() {
  Voice.cancel(); Mascot.quiet(); show('game'); $('#gameDone').hidden = true;
  Object.assign(G, { round: 0, score: 0, open: true, my: ++G.my, locked: false });
  $('#gameScore').textContent = '0 / 10';
  Mascot.say('Pop the right letter!', { hold: 1200 }); setTimeout(() => nextRound(G.my), 1500);
}
function nextRound(my) {
  if (!G.open || my !== G.my) return;
  const sky = $('#sky'); sky.innerHTML = '';
  if (G.round >= 10) return endGame();
  G.round++; G.locked = false;
  const pool = letterPool(), target = rand(pool); G.target = target;
  const others = pool.filter(c => c.toLowerCase() !== target.toLowerCase());
  const extra = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(c => c !== target.toUpperCase());
  const picks = [target];
  while (picks.length < 5) { const c = rand(others.length > 3 ? others : extra); if (!picks.some(p => p.toLowerCase() === c.toLowerCase())) picks.push(Math.random() < 0.5 ? c : c.toLowerCase()); }
  picks.sort(() => Math.random() - 0.5);
  $('#prompt').textContent = `Pop the letter ${target}!`;
  Mascot.say(`Pop the letter ${SPOKEN[target]}!`, { hold: 800 });
  const W = sky.clientWidth || 360;
  picks.forEach((c, k) => {
    const b = document.createElement('div'); b.className = 'balloon'; b.textContent = c;
    b.style.setProperty('--c', COLORS[(k * 2 + G.round) % COLORS.length]); b.style.setProperty('--t', (12 + Math.random() * 3) + 's');
    b.style.left = Math.max(4, Math.min(W - 82, (k + 0.5) * (W / 5) - 39 + (Math.random() * 16 - 8))) + 'px'; b.style.animationDelay = (k * 0.35) + 's';
    b.addEventListener('pointerdown', e => { e.preventDefault(); popBalloon(b, c, my); });
    b.addEventListener('animationend', ev => { if (ev.animationName === 'balloon-rise' && c === target && G.open && !G.locked && my === G.my) missed(my); b.remove(); });
    sky.appendChild(b);
  });
}
function popBalloon(b, c, my) {
  if (G.locked || my !== G.my) return;
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  if (c.toLowerCase() === G.target.toLowerCase()) {
    G.locked = true; G.score++; $('#gameScore').textContent = `${G.score} / 10`;
    b.classList.add('popped'); Sound.pop(); burst(x, y, 16); spark(x, y, '⭐'); Mascot.mood('cheer', 900); Mascot.say(rand(PRAISE), { hold: 500 });
    setTimeout(() => nextRound(my), 1100);
  } else {
    Sound.boing(); b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); Mascot.oops();
  }
}
function missed(my) {
  G.locked = true; Sound.oops(); Mascot.say('Oh no, it floated away!', { hold: 900 }); setTimeout(() => nextRound(my), 1200);
}
function endGame() {
  G.open = false; const s = G.score, stars = s >= 9 ? 3 : s >= 6 ? 2 : 1;
  state.pops += s; save(); const nb = checkBadges();
  Sound.fanfare(); confetti(); Mascot.center(); Mascot.cheer(); Mascot.say(`You popped ${s} balloons!`, { hold: 2500 });
  $('#gameStars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  $('#gameTitle').textContent = s >= 9 ? 'Pop-tastic!' : 'Great popping!'; $('#gameText').textContent = `You popped ${s} out of 10.`;
  $('#gameDone').hidden = false;
  nb.forEach((b, k) => setTimeout(() => toast(`New badge! ${b.icon} ${b.name}`), 1500 + k * 3300));
}

/* ------------------------------------------------------------ sticker book */
function renderBook() {
  const body = $('#bookBody'); body.innerHTML = '';
  const bh = document.createElement('h3'); bh.textContent = '🏅 Badges'; body.appendChild(bh);
  const bg = document.createElement('div'); bg.className = 'badges';
  BADGES.forEach(b => { const d = document.createElement('div'); d.className = 'badge' + (state.badges[b.id] ? '' : ' locked'); d.innerHTML = `<span class="bi">${b.icon}</span><div><b>${b.name}</b>${b.desc}</div>`; bg.appendChild(d); });
  body.appendChild(bg);
  let got = 0;
  WORLDS.forEach(w => {
    const h = document.createElement('h3'); h.textContent = `${w.icon} ${w.name}`; body.appendChild(h);
    const g = document.createElement('div'); g.className = 'book-grid'; body.appendChild(g);
    LEVELS.filter(l => l.world === w.id).forEach(l => {
      const have = starsOf(l) > 0; if (have) got++;
      const d = document.createElement('div'); d.className = 'sticker' + (have ? '' : ' locked'); d.innerHTML = `<small>${l.title}</small><span>${have ? l.sticker : '❔'}</span>`;
      if (have) d.onclick = () => { Sound.giggle(); Mascot.say(`${l.word}!`); burst(d.getBoundingClientRect().left + 30, d.getBoundingClientRect().top + 30, 8); };
      g.appendChild(d);
    });
  });
  $('#bookCount').textContent = `${got}/${LEVELS.length}`;
}

/* ------------------------------------------------------------ wiring */
function goMap() { tok++; G.open = false; G.my++; Voice.cancel(); Mascot.quiet(); cur = null; $('#done').hidden = true; $('#gameDone').hidden = true; autoWorldIfNew(); renderMap(); show('map'); }
let mapVisited = false;
function autoWorldIfNew() { if (!mapVisited) { autoWorld(); mapVisited = true; } }

function dayKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function updateStreak() {
  const now = new Date(), today = dayKey(now), y = new Date(now); y.setDate(y.getDate() - 1);
  if (state.lastDay === today) return;
  state.streak = state.lastDay === dayKey(y) ? state.streak + 1 : 1; state.lastDay = today; save();
}

$('#play').addEventListener('click', () => {
  Sound.init(); Voice.init(); Voice.enabled = state.voice; updateStreak();
  Sound.startMusic(state.music); refreshToggles(); Sound.whoosh();
  goMap();
  setTimeout(() => {
    const total = totalStars();
    Mascot.say(total ? (state.streak >= 2 ? `Welcome back! ${state.streak} days in a row!` : 'Welcome back, friend!') : "Hi! I'm Bloop! Let's learn to write!", { hold: 2200 });
  }, 500);
});
$('#back').addEventListener('click', goMap);
$('#toMap').addEventListener('click', goMap);
$('#gameBack').addEventListener('click', goMap);
$('#gameMap').addEventListener('click', goMap);
$('#bookBack').addEventListener('click', goMap);
$('#gameAgain').addEventListener('click', () => { Mascot.resume(); openGame(); });
$('#toGame').addEventListener('click', openGame);
$('#toBook').addEventListener('click', () => { Voice.cancel(); Mascot.quiet(); renderBook(); show('book'); Mascot.say('Look at all your stickers!', { hold: 1500 }); });
$('#next').addEventListener('click', () => { $('#done').hidden = true; Mascot.resume(); openLevel(Math.min(S.lv.index + 1, LEVELS.length - 1)); });
$('#again').addEventListener('click', () => { $('#done').hidden = true; Mascot.resume(); S.g = 0; S.slips = 0; const my = ++tok; const lv = S.lv; [...$('#strip').children].forEach(s => s.className = ''); runGlyph(my, false); });
$('#watch').addEventListener('click', async () => { if (!cur) return; const my = ++tok; Voice.cancel(); await demo(my, 1); if (tok === my) startTracing(); });
$('#clear').addEventListener('click', () => { if (cur && !cur.busy) { Sound.whoosh(); startTracing(); } });
$('#hear').addEventListener('click', () => { if (S) Mascot.say(introLine(S.lv), { hold: 800 }); });
['musicBtn', 'musicBtn2'].forEach(id => $('#' + id).addEventListener('click', () => { state.music = !state.music; save(); state.music ? Sound.startMusic(true) : Sound.stopMusic(); refreshToggles(); }));
['voiceBtn', 'voiceBtn2'].forEach(id => $('#' + id).addEventListener('click', () => { state.voice = !state.voice; Voice.enabled = state.voice; save(); if (!state.voice) Voice.cancel(); refreshToggles(); }));
document.addEventListener('visibilitychange', () => {
  if (!Sound.ctx) return;
  if (document.hidden) { Sound.ctx.suspend(); Voice.cancel(); } else Sound.ctx.resume();
});

buildDecor(); Mascot.build(); show('home');
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__app = { openLevel, openGame, state, get cur() { return cur; }, get S() { return S; }, LEVELS };
})();
