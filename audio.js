// Music, sound effects and the mascot's voice. All sounds are synthesised – no audio files needed.
const Sound = {
  ctx: null, music: null, sfx: null, timer: null, step: 0, next: 0, noise: null, on: false,
  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const c = this.ctx = new AC();
    this.music = c.createGain(); this.music.gain.value = 0;
    this.sfx = c.createGain(); this.sfx.gain.value = 0.7;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    this.music.connect(lp); lp.connect(c.destination); this.sfx.connect(c.destination);
    const len = c.sampleRate; this.noise = c.createBuffer(1, len, c.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },
  tone(f, t, dur, type, vol, bus, glideTo) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || this.sfx); o.start(t); o.stop(t + dur + 0.05);
  },
  burst(t, dur, vol, freq, q = 1, type = 'bandpass') {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfx); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  },

  /* ---- background music: a bouncy little loop ---- */
  startMusic(enabled) {
    if (!this.ctx || this.timer || !enabled) return;
    this.ctx.resume && this.ctx.resume();
    this.music.gain.cancelScheduledValues(this.ctx.currentTime);
    this.music.gain.linearRampToValueAtTime(0.6, this.ctx.currentTime + 1.2);
    this.next = this.ctx.currentTime + 0.1;
    const roots = [130.81, 98.0, 110.0, 87.31];                       // C G Am F
    const triads = [[261.63, 329.63, 392.0], [246.94, 293.66, 392.0], [261.63, 329.63, 440.0], [261.63, 349.23, 440.0]];
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    let last = 2, rest = 0;
    const dt = 60 / 116 / 2;
    this.timer = setInterval(() => {
      while (this.next < this.ctx.currentTime + 0.3) {
        const t = this.next, bar = Math.floor(this.step / 8) % 4, s = this.step % 8;
        if (s === 0 || s === 4) this.tone(roots[bar] * (s === 4 ? 1.5 : 1), t, 0.34, 'triangle', 0.16, this.music);
        if (s === 2 || s === 6) triads[bar].forEach(f => this.tone(f, t, 0.14, 'sine', 0.04, this.music));
        if (Math.random() < 0.55) {
          last = Math.max(0, Math.min(scale.length - 1, last + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
          this.tone(scale[last], t, 0.2, 'triangle', 0.07, this.music);
        }
        this.next += dt; this.step++;
      }
    }, 80);
  },
  stopMusic() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (this.ctx) { this.music.gain.cancelScheduledValues(this.ctx.currentTime); this.music.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2); }
  },
  duck(on) { if (this.ctx && this.timer) this.music.gain.setTargetAtTime(on ? 0.22 : 0.6, this.ctx.currentTime, 0.15); },

  /* ---- sound effects ---- */
  ding(i = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime, f = [659.25, 783.99, 880, 987.77, 1174.66][i % 5];
    this.tone(f, t, 0.55, 'sine', 0.25); this.tone(f * 2, t, 0.3, 'sine', 0.08);
  },
  pop() {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    this.burst(t, 0.12, 0.7, 1800, 0.7); this.tone(520, t, 0.12, 'sine', 0.3, null, 140);
  },
  boing() { if (this.ctx) { const t = this.ctx.currentTime; this.tone(180, t, 0.4, 'sine', 0.35, null, 420); this.tone(420, t + 0.2, 0.3, 'sine', 0.2, null, 150); } },
  whoosh() { if (this.ctx) { const t = this.ctx.currentTime; this.burst(t, 0.45, 0.35, 900, 0.6); } },
  giggle() {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    for (let i = 0; i < 6; i++) this.tone(700 + Math.random() * 500, t + i * 0.07, 0.06, 'square', 0.1, null, 900 + Math.random() * 400);
  },
  star(i) { if (this.ctx) { const t = this.ctx.currentTime; this.tone(523.25 * Math.pow(1.26, i), t, 0.5, 'triangle', 0.3); this.tone(1046.5 * Math.pow(1.26, i), t, 0.3, 'sine', 0.1); } },
  fanfare() {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, t + i * 0.11, 0.7, 'triangle', 0.22));
    for (let i = 0; i < 6; i++) this.burst(t + 0.2 + i * 0.09, 0.14, 0.25, 3000 + i * 300, 1.2);
  },
  oops() { if (this.ctx) { const t = this.ctx.currentTime; this.tone(330, t, 0.18, 'sawtooth', 0.12, null, 220); this.tone(262, t + 0.15, 0.25, 'sawtooth', 0.12, null, 160); } },
};

const Voice = {
  voice: null, supported: 'speechSynthesis' in window, enabled: true, onTalk: null, _id: 0,
  init() {
    if (!this.supported) return;
    const pick = () => {
      const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
      const prefs = [/Google US English/i, /Samantha/i, /Aria|Jenny|Ana|Zira/i, /Female/i, /en[-_]US/i, /en[-_](GB|AU|IN)/i];
      let v = null; for (const p of prefs) { v = vs.find(x => p.test(x.name) || p.test(x.lang)); if (v) break; }
      this.voice = v || vs[0] || null;
    };
    pick();
    speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', pick);
  },
  // Always resolves when the line has been "spoken" – with or without sound – so the mascot can lip-sync either way.
  speak(text) {
    const id = ++this._id;
    return new Promise(resolve => {
      const talk = on => { if (id === this._id && this.onTalk) this.onTalk(on); };
      const fake = () => { talk(true); setTimeout(() => { talk(false); resolve(); }, Math.min(5000, 700 + text.length * 65)); };
      if (!this.enabled || !this.supported) return fake();
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (this.voice) { u.voice = this.voice; u.lang = this.voice.lang; } else u.lang = 'en-US';
      u.pitch = 1.55; u.rate = 0.95;
      let done = false;
      const fin = () => { if (done) return; done = true; Sound.duck(false); talk(false); resolve(); };
      u.onstart = () => { Sound.duck(true); talk(true); };
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, 9000);
      speechSynthesis.speak(u);
    });
  },
  cancel() { this._id++; if (this.supported) speechSynthesis.cancel(); if (this.onTalk) this.onTalk(false); },
};
