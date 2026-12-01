// Bloop – the floating guide. Talks (speech bubble + lip-sync), cheers, giggles, follows your finger with its eyes
// and drifts around each screen.
const Mascot = (() => {
  const SVG = `
<svg id="bloop" viewBox="0 0 120 150" aria-hidden="true">
  <defs>
    <linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b6bff"/><stop offset="1" stop-color="#6a3de8"/></linearGradient>
    <radialGradient id="bulb" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff7b0"/><stop offset="1" stop-color="#ffc400"/></radialGradient>
  </defs>
  <ellipse class="shadow" cx="60" cy="145" rx="30" ry="5" fill="#000" opacity=".15"/>
  <g class="body">
    <path d="M60 24 Q56 8 68 5" stroke="#6a3de8" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <circle class="bulb" cx="69" cy="6" r="8" fill="url(#bulb)" stroke="#fff" stroke-width="2"/>
    <g class="arm arm-l"><path d="M20 88 Q4 90 6 104" stroke="#8458ff" stroke-width="11" fill="none" stroke-linecap="round"/></g>
    <g class="arm arm-r"><path d="M100 88 Q116 90 114 104" stroke="#8458ff" stroke-width="11" fill="none" stroke-linecap="round"/></g>
    <path d="M60 22 C102 22 114 62 110 96 C106 128 84 142 60 142 C36 142 14 128 10 96 C6 62 18 22 60 22Z" fill="url(#bg1)"/>
    <path d="M30 40 Q42 28 56 28" stroke="#fff" stroke-width="5" opacity=".35" fill="none" stroke-linecap="round"/>
    <ellipse cx="60" cy="112" rx="30" ry="24" fill="#fff" opacity=".28"/>
    <g class="eyes">
      <circle cx="42" cy="68" r="15" fill="#fff"/><circle cx="78" cy="68" r="15" fill="#fff"/>
      <g class="pupils"><circle class="pl" cx="44" cy="70" r="7" fill="#2b1a6b"/><circle class="pr" cx="76" cy="70" r="7" fill="#2b1a6b"/>
        <circle cx="46" cy="67" r="2.4" fill="#fff"/><circle cx="78" cy="67" r="2.4" fill="#fff"/></g>
    </g>
    <ellipse cx="26" cy="92" rx="8" ry="5" fill="#ff7eb6" opacity=".75"/><ellipse cx="94" cy="92" rx="8" ry="5" fill="#ff7eb6" opacity=".75"/>
    <path class="smile" d="M44 96 Q60 112 76 96" stroke="#2b1a6b" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <g class="mouth"><ellipse cx="60" cy="102" rx="13" ry="11" fill="#2b1a6b"/><ellipse cx="60" cy="108" rx="7" ry="4.5" fill="#ff7eb6"/></g>
    <path d="M34 142 q-6 4 -16 2" stroke="#6a3de8" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M86 142 q6 4 16 2" stroke="#6a3de8" stroke-width="9" fill="none" stroke-linecap="round"/>
  </g>
</svg>`;

  let root, bubble, bubbleText, svg, token = 0, hideTimer, roamTimer, blinkTimer;
  let zone = 'home', x = 0, y = 0, size = 90, wob = [0, 0];

  function build() {
    root = document.createElement('div'); root.id = 'mascot';
    root.innerHTML = `<div class="bubble" hidden><span></span></div><div class="mwrap">${SVG}</div>`;
    document.body.appendChild(root);
    bubble = root.querySelector('.bubble'); bubbleText = bubble.firstElementChild;
    svg = root.querySelector('#bloop');
    Voice.onTalk = on => root.classList.toggle('talk', on);
    root.querySelector('.mwrap').addEventListener('pointerdown', () => { if (zone === 'home') poke(); });
    document.addEventListener('pointermove', look, { passive: true });
    const blink = () => { root.classList.add('blink'); setTimeout(() => root.classList.remove('blink'), 140); blinkTimer = setTimeout(blink, 2200 + Math.random() * 3000); };
    blink();
    place(0.5, 0.35, true);
  }

  function look(e) {
    if (!svg) return;
    const r = svg.getBoundingClientRect(); if (!r.width) return;
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
    const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1, m = Math.min(5, d / 40);
    svg.style.setProperty('--px', (dx / d * m).toFixed(1) + 'px'); svg.style.setProperty('--py', (dy / d * m).toFixed(1) + 'px');
  }

  // Position by fraction of the free screen area.
  function place(fx, fy, instant) {
    const vw = window.innerWidth, vh = window.innerHeight;
    x = fx * (vw - size) + wob[0]; y = fy * (vh - size * 1.2) + wob[1];
    root.style.setProperty('--size', size + 'px');
    if (instant) root.style.transition = 'none';
    root.style.transform = `translate(${x}px, ${y}px)`;
    if (instant) { void root.offsetWidth; root.style.transition = ''; }
    bubble.className = 'bubble ' + (y < 130 ? 'below ' : '') + (fx > 0.5 ? 'to-left' : 'to-right');
  }

  const ZONES = {
    home: { size: 150, spots: [[0.5, 0.30], [0.22, 0.34], [0.78, 0.34], [0.5, 0.27]], every: 3200 },
    map: { size: 74, spots: [[0.08, 0.93], [0.5, 0.94], [0.9, 0.93], [0.3, 0.93], [0.7, 0.94]], every: 4200 },
    level: { size: 70, spots: [[0.93, 0.115], [0.92, 0.125], [0.94, 0.108]], every: 3500 },
    other: { size: 74, spots: [[0.9, 0.12], [0.08, 0.12], [0.9, 0.9], [0.1, 0.9]], every: 4500 },
  };

  function setScreen(name) {
    zone = name; const z = ZONES[name] || ZONES.other;
    size = z.size; root.classList.toggle('big', name === 'home');
    root.classList.toggle('interactive', name === 'home');
    clearInterval(roamTimer); hop(z);
    roamTimer = setInterval(() => hop(z), z.every);
  }
  function hop(z) {
    const s = z.spots[Math.floor(Math.random() * z.spots.length)];
    wob = zone === 'level' ? [Math.random() * 8 - 4, Math.random() * 8 - 4] : [Math.random() * 20 - 10, Math.random() * 20 - 10];
    place(s[0], s[1]);
  }

  function showBubble(text) {
    bubbleText.textContent = text; bubble.hidden = false; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
  }
  async function say(text, o = {}) {
    const my = ++token; clearTimeout(hideTimer);
    showBubble(text);
    if (o.mood) mood(o.mood);
    await Voice.speak(text);
    if (my !== token) return;
    hideTimer = setTimeout(() => { if (my === token) bubble.hidden = true; }, o.hold || 1600);
  }
  function mood(m, ms = 1500) {
    root.classList.remove('cheer', 'oops', 'spin');
    void root.offsetWidth; root.classList.add(m);
    setTimeout(() => root.classList.remove(m), ms);
  }
  function cheer() { Sound.whoosh(); mood('cheer', 2200); }
  function oops() { Sound.oops(); mood('oops', 900); }
  function poke() {
    Sound.giggle(); mood('spin', 900);
    say(SILLY[Math.floor(Math.random() * SILLY.length)]);
  }
  // Fly to the middle of the screen for celebrations, then return to the zone.
  function center() { clearInterval(roamTimer); wob = [0, 0]; const s = size; size = 120; place(0.5, 0.25); size = s; }
  function resume() { setScreen(zone); }

  return { build, setScreen, say, mood, cheer, oops, poke, center, resume, get zone() { return zone; },
           quiet() { token++; bubble.hidden = true; Voice.cancel(); } };
})();
