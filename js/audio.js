// Everything is synthesised. The same symptom vector that drives the image drives the sound.

const CHORD = [146.83, 220.0, 277.18, 329.63, 369.99];                       // Dmaj9: "the song"
// What your touch plays, in semitones above D. It starts major and loses a note to the dark each step:
// the third falls (at Night, not before), then the sixth, then the second, then the fifth. The last is the ending: open fifths.
const SCALES = [[0, 2, 4, 7, 9], [0, 2, 3, 7, 9], [0, 2, 3, 7, 8], [0, 1, 3, 7, 8], [0, 1, 3, 6, 8], [0, 1, 3, 6, 10], [0, 7, 12, 19, 24]];
// The song follows: major until Night, then minor, flat-nine, diminished.
const CHORDS = [[0, 7, 11, 14, 16], [0, 7, 10, 14, 15], [0, 7, 10, 14, 15], [0, 7, 10, 13, 15], [0, 6, 10, 13, 15], [0, 6, 10, 13, 15], [0, 7, 12, 14, 19]];
const rnd = (a, b) => a + Math.random() * (b - a);

export class Sound {
  constructor() { this.ctx = null; this.beat = 0; this.zap = 0; this.kick = 0; this.dark = 0; }

  setDark(level) {
    this.dark = level;
    if (!this.ctx) return;
    CHORDS[level].forEach((semi, i) => {
      for (const o of this.voices[i]) o.frequency.setTargetAtTime(146.83 * Math.pow(2, semi / 12), this.ctx.currentTime, 1.2);
    });
  }

  start(gentle) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();
    this.k = gentle ? 0.5 : 1;
    this.hbT = 0; this.whT = 2; this.zapT = 3; this.tickT = 0;

    const out = this.out = ctx.createGain(); out.gain.value = 0;
    const lp = this.lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 8;
    out.connect(lp); lp.connect(comp); comp.connect(ctx.destination);
    out.gain.setTargetAtTime(0.9, ctx.currentTime, 1.5);

    // reverb: the room that feeling used to have
    const len = ctx.sampleRate * 3.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const rv = this.rv = ctx.createConvolver(); rv.buffer = ir;
    const rvg = ctx.createGain(); rvg.gain.value = 0.5; rv.connect(rvg); rvg.connect(out);

    const nb = this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    // the song, twice: once alive (detuned saws, filter breathing, reverb), once as bare sines
    const warm = this.warm = ctx.createGain(); warm.gain.value = 0;
    const wf = ctx.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 900; wf.Q.value = 0.7;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lg = ctx.createGain(); lg.gain.value = 350;
    lfo.connect(lg); lg.connect(wf.frequency); lfo.start();
    wf.connect(warm); warm.connect(out); warm.connect(rv);
    const flat = this.flat = ctx.createGain(); flat.gain.value = 0; flat.connect(out);
    this.voices = [];
    for (const f of CHORD) {
      const grp = []; this.voices.push(grp);
      for (const cents of [-7, 6]) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = cents;
        const g = ctx.createGain(); g.gain.value = 0.05; o.connect(g); g.connect(wf); o.start(); grp.push(o);
      }
      const s = ctx.createOscillator(); s.frequency.value = f;
      const g = ctx.createGain(); g.gain.value = 0.06; s.connect(g); g.connect(flat); s.start(); grp.push(s);
    }

    // tinnitus and the hum of a house at 3am
    this.tin = ctx.createGain(); this.tin.gain.value = 0; this.tin.connect(out);
    for (const f of [7400, 7437]) { const o = ctx.createOscillator(); o.frequency.value = f; o.connect(this.tin); o.start(); }
    // signal: a tritone that never resolves. surge: adrenaline, as noise
    this.sig = ctx.createGain(); this.sig.gain.value = 0; this.sig.connect(out); this.sig.connect(rv);
    const sf = ctx.createBiquadFilter(); sf.type = 'lowpass'; sf.frequency.value = 700; sf.connect(this.sig);
    for (const f of [110, 155.56, 156.4]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(sf); o.start(); }
    this.surge = ctx.createGain(); this.surge.gain.value = 0; this.surge.connect(out);
    const sn = ctx.createBufferSource(); sn.buffer = nb; sn.loop = true;
    const sb = this.surgeF = ctx.createBiquadFilter(); sb.type = 'bandpass'; sb.frequency.value = 900; sb.Q.value = 0.8;
    sn.connect(sb); sb.connect(this.surge); sn.start();
    this.hum = ctx.createGain(); this.hum.gain.value = 0; this.hum.connect(out);
    const ho = ctx.createOscillator(); ho.type = 'sawtooth'; ho.frequency.value = 50;
    const hf = ctx.createBiquadFilter(); hf.type = 'lowpass'; hf.frequency.value = 220; ho.connect(hf); hf.connect(this.hum); ho.start();
  }

  // Sounds have a place around your head; turning your head turns the room.
  _at(d) {
    const p = this.ctx.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 1;
    p.positionX.value = d[0]; p.positionY.value = d[1]; p.positionZ.value = d[2]; return p;
  }
  listen(f, u) {
    const L = this.ctx && this.ctx.listener; if (!L) return;
    if (L.forwardX) {
      L.forwardX.value = f[0]; L.forwardY.value = f[1]; L.forwardZ.value = f[2];
      L.upX.value = u[0]; L.upY.value = u[1]; L.upZ.value = u[2];
    } else L.setOrientation(f[0], f[1], f[2], u[0], u[1], u[2]);
  }
  _noise(when, dur) {
    const s = this.ctx.createBufferSource(); s.buffer = this.noise; s.loop = true;
    s.start(when, Math.random()); s.stop(when + dur); return s;
  }
  _env(g, when, peak, attack, decay) {
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), when + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, when + attack + decay);
  }
  _thump(when, level, f0 = 70) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(f0, when); o.frequency.exponentialRampToValueAtTime(f0 * 0.55, when + 0.12);
    this._env(g, when, level, 0.006, 0.22); o.connect(g); g.connect(this.out); o.start(when); o.stop(when + 0.3);
  }

  // Your touch. Alive: a note that rings into the room. Numb: a small dead knock. Behind glass: late.
  touch(x01, strength, P, dir) {
    const c = this.ctx; if (!c) return;
    strength *= 1 - (P.silence || 0);          // in What's left, nothing answers at all
    if (strength < 0.02) return;
    const d = this.dark, sour = Math.min(d, 5);   // darker chapters keep a thin, sour note alive under the knock
    const when = c.currentTime + P.glass * 0.28, alive = Math.max(1 - P.numb, sour * 0.05) * strength;
    if (alive > 0.04) {
      const i = Math.max(0, Math.min(9, Math.floor(x01 * 10))), drop = d >= 3 && d < 6 ? 0.5 : 1;
      const f = 293.66 * drop * Math.pow(2, (SCALES[d][i % 5] + 12 * Math.floor(i / 5)) / 12);
      const pn = this._at(dir || [x01 * 2 - 1, 0, -1]);
      const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f;
      if (d < 6) o.detune.value = rnd(-1, 1) * sour * 7;
      this._env(g, when, 0.2 * alive, 0.01, 1.8); o.connect(g); g.connect(pn); pn.connect(this.out); pn.connect(this.rv);
      o.start(when); o.stop(when + 2);
    }
    if (P.numb > 0.3) this._thump(when, 0.1 * P.numb * strength, 95);
  }

  cue(name) {
    const c = this.ctx; if (!c) return;
    const now = c.currentTime;
    if (name === 'slam') {
      const n = this._noise(now, 0.7), f = c.createBiquadFilter(), g = c.createGain();
      f.type = 'lowpass'; f.frequency.value = 500; this._env(g, now, 0.8 * this.k, 0.004, 0.5);
      const pn = this._at([-0.8, 0, 0.6]);                       // behind you, down the hall
      n.connect(f); f.connect(g); g.connect(pn); pn.connect(this.out); pn.connect(this.rv);
      this._thump(now, 0.7 * this.k, 60); this.kick = 1;
    } else if (name === 'dawn') {
      // the lights: every note of the song at once, rising into the room
      [0, 7, 12, 16, 19, 23, 26].forEach((semi, i) => {
        const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle';
        o.frequency.value = 146.83 * Math.pow(2, semi / 12);
        g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.07, now + 0.5 + i * 0.12);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 6);
        o.connect(g); g.connect(this.out); g.connect(this.rv); o.start(now); o.stop(now + 6.2);
      });
    } else if (name === 'zap') this._zap(now);
    else if (name === 'hit' || name === 'swallow') {
      // a chapter lands in the chest
      const big = name === 'swallow' ? 1 : 0.6, o = c.createOscillator(), g = c.createGain();
      o.frequency.setValueAtTime(62, now); o.frequency.exponentialRampToValueAtTime(27, now + 1.4);
      this._env(g, now, 0.9 * big * (0.5 + 0.5 * this.k), 0.008, 1.9); o.connect(g); g.connect(this.out);
      o.start(now); o.stop(now + 2.1);
      const n = this._noise(now, 1.2), f = c.createBiquadFilter(), ng = c.createGain();
      f.type = 'lowpass'; f.frequency.setValueAtTime(1400, now); f.frequency.exponentialRampToValueAtTime(90, now + 1);
      this._env(ng, now, 0.3 * big * this.k, 0.004, 1); n.connect(f); f.connect(ng); ng.connect(this.out); ng.connect(this.rv);
    }
  }

  _zap(now) {
    const c = this.ctx, n = this._noise(now, 0.1), f = c.createBiquadFilter(), g = c.createGain();
    const za = rnd(0, 6.283), p = this._at([Math.sin(za), rnd(-0.4, 0.6), Math.cos(za)]);
    f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 1.5;
    this._env(g, now, 0.16 * this.k, 0.002, 0.06);
    const o = c.createOscillator(); o.type = 'square';
    o.frequency.setValueAtTime(1900, now); o.frequency.exponentialRampToValueAtTime(240, now + 0.07);
    const og = c.createGain(); this._env(og, now, 0.04 * this.k, 0.002, 0.07);
    n.connect(f); f.connect(g); g.connect(p); o.connect(og); og.connect(p); p.connect(this.out);
    o.start(now); o.stop(now + 0.1); this.zap = 1;
  }

  // Almost-words: breath through two moving formants, somewhere off to one side.
  _whisper(now, level) {
    const c = this.ctx, syl = Math.floor(rnd(3, 9));
    let t = now; const times = [];
    for (let i = 0; i < syl; i++) { const d = rnd(0.09, 0.2); times.push([t, d]); t += d + rnd(0.02, 0.09); }
    const n = this._noise(now, t - now + 0.1), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 350;
    const f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g = c.createGain();
    f1.type = f2.type = 'bandpass'; f1.Q.value = 6; f2.Q.value = 9; g.gain.value = 0.0001;
    // beside you or behind you, close, and moving
    const side = Math.random() < 0.5 ? -1 : 1, a0 = side * rnd(0.9, 2.9), a1 = a0 + rnd(-0.9, 0.9), p = this._at([Math.sin(a0), rnd(-0.2, 0.3), -Math.cos(a0)]);
    p.positionX.setValueAtTime(Math.sin(a0), now); p.positionX.linearRampToValueAtTime(Math.sin(a1), t);
    p.positionZ.setValueAtTime(-Math.cos(a0), now); p.positionZ.linearRampToValueAtTime(-Math.cos(a1), t);
    for (const [s, d] of times) {
      f1.frequency.setValueAtTime(rnd(450, 950), s); f2.frequency.setValueAtTime(rnd(1300, 2700), s);
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(level * rnd(0.5, 1), s + d * 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, s + d);
    }
    n.connect(hp); hp.connect(f1); hp.connect(f2); f1.connect(g); f2.connect(g); g.connect(p); p.connect(this.out); p.connect(this.rv);
  }

  update(P, dt, restless = 0) {
    const c = this.ctx; if (!c) return;
    const now = c.currentTime, k = this.k, set = (param, v, tc = 0.6) => param.setTargetAtTime(v, now, tc);
    set(this.warm.gain, P.warm * (1 - P.flat) * (1 - P.night) * 0.55);
    set(this.flat.gain, P.flat * 0.5);
    set(this.tin.gain, (P.night * 0.008 + P.wired * 0.013 + P.signal * 0.005 + P.grief * 0.006) * k);   // and in what's left: a faint ringing, alone
    set(this.hum.gain, P.night * 0.07);
    set(this.sig.gain, P.signal * 0.05);
    set(this.surge.gain, (restless * 0.3 + P.wired * 0.02) * k, 0.15);
    set(this.surgeF.frequency, 900 + restless * 3200, 0.15);
    // fog muffles, glass puts the whole world in another room
    const cut = Math.exp(Math.log(18000) + (Math.log(2200) - Math.log(18000)) * P.fog);
    set(this.lp.frequency, cut + (700 - cut) * P.glass, 0.4);

    this.hbT -= dt;
    if (this.hbT <= 0) {
      const period = 60 / (58 + P.wired * 72), lvl = P.wired * 0.65 + P.night * 0.25 + P.grief * 0.3;
      this.hbT = period;
      if (lvl > 0.03) { this._thump(now, lvl); this._thump(now + period * 0.3, lvl * 0.65, 60); this.beat = 1; }
    }
    if (P.night > 0.1) {
      this.tickT -= dt;
      if (this.tickT <= 0) {
        this.tickT = 1;
        const n = this._noise(now, 0.02), f = c.createBiquadFilter(), g = c.createGain();
        f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 3; this._env(g, now, 0.05 * Math.max(P.night, 0.5), 0.001, 0.012);
        n.connect(f); f.connect(g); g.connect(this.out);
      }
    }
    if (P.wired > 0.35) {
      this.zapT -= dt;
      if (this.zapT <= 0) { this.zapT = rnd(2.5, 7) / k; this._zap(now); }
    }
    if (P.signal > 0.15) {
      this.whT -= dt;
      if (this.whT <= 0) { this.whT = rnd(1, 1.5 + 5 * (1.1 - P.signal)); this._whisper(now, 0.16 * P.signal * (0.5 + 0.5 * k)); }
    }
  }

  quiet(on) { if (this.ctx) this.out.gain.setTargetAtTime(on ? 0 : 0.9, this.ctx.currentTime, on ? 0.25 : 1.2); }
}
