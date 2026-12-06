import { CHAPTERS } from './score.js';
import { createVisual } from './visual.js';
import { createSpace } from './space.js';
import { Sound } from './audio.js';

const $ = (id) => document.getElementById(id);
const el = { choice: $('choice'), stage: $('stage'), line: $('line'), chapter: $('chapter'), hint: $('hint'), pill: $('pill'),
  clock: $('clock'), clockTime: $('clock-time'), clockNight: $('clock-night'), cursor: $('cursor'),
  threshold: $('threshold'), quiet: $('quiet'), after: $('after') };

const KEYS = ['warm', 'numb', 'flat', 'fog', 'night', 'wired', 'glass', 'signal', 'grief', 'ember', 'silence', 'pill', 'hollow'];
const P = Object.fromEntries(KEYS.map((k) => [k, 0]));   // where the body is
const T = { ...P, warm: 0.7 };                           // where it is being taken
const params = new URLSearchParams(location.search);

let visual;
try { visual = createVisual($('gl')); } catch (e) { console.error(e); visual = { ok: false, render() {} }; }
const sound = new Sound();

let K = 1;                 // intensity: 1 full, .5 gentle
let mode = 'flat', space = null, xr = null, sweep = 0;   // 'space': the world is around you (screen or headset)
let live = false, paused = false, locked = true, ended = false;
let ci = 0, li = -1, line = null, wait = null, shownAt = 0, touches = 0;
let holding = false, holdT = 0, altTimer = 0, altI = 0, wordTimer = 0;
let beat = 0, zap = 0, zapY = 0, kick = 0, quiet = 0, shock = 9, shockAmp = 0;
let clockNow = 194, clockTo = 194;
const impact = (amp) => { shock = 0; shockAmp = amp * K; };
const ptr = { x: innerWidth / 2, y: innerHeight / 2, cx: innerWidth / 2, cy: innerHeight / 2, travel: 0 };
const ripples = Array.from({ length: 8 }, () => ({ x: 0, y: 0, dir: null, age: 0, w: 0 }));
let ri = 0;

// ---------- text ----------
function setText(text) {
  el.line.innerHTML = text.split(' ').map((w, i) =>
    `<span class="w" style="animation-delay:${i * 45}ms">${w.replace(/\*(.+?)\*/, '<em>$1</em>')}</span>`).join(' ');
}

function showLine(L) {
  line = L; locked = true;
  el.line.classList.remove('on'); el.hint.classList.remove('on');
  setTimeout(() => {
    if (line !== L) return;
    if (L.set) Object.assign(T, L.set);
    if (L.cue) sound.cue(L.cue);
    if (L.cue === 'dawn') impact(1);
    if (L.dark != null) sound.setDark(L.dark);
    if (L.clock) { clockTo = L.clock[0] + (L.clock[0] < clockNow ? 1440 : 0); el.clockNight.textContent = `night ${L.clock[1]}`; }
    setText(L.t);
    el.line.classList.toggle('doctor', L.voice === 'doctor');
    el.line.classList.add('on');
    wait = L.wait || null; touches = 0; holdT = 0; holding = false; altI = 0; altTimer = 2.2;
    el.pill.hidden = wait !== 'take'; el.choice.hidden = wait !== 'choice';
    el.hint.textContent = { touch: 'move · touch', hold: 'press and hold', take: '', choice: '' }[wait] ?? '·';
    void el.hint.offsetWidth; el.hint.classList.add('on');
    shownAt = performance.now(); locked = false;
  }, 450);
}

function gotoChapter(i) {
  ci = i; li = -1; line = null; locked = true; wait = null;
  const ch = CHAPTERS[i];
  if (!ch) return finish();
  Object.assign(T, ch.set);
  sound.setDark(ch.dark);
  el.line.classList.remove('on'); el.hint.classList.remove('on'); el.pill.hidden = true; el.choice.hidden = true;
  el.clock.hidden = true;
  el.chapter.innerHTML = `<div class="n">${ch.n}</div><div class="t">${ch.title}</div>`;
  setTimeout(() => {
    if (ci !== i) return;
    el.chapter.classList.add('on');
    if (i > 0) { sound.cue('hit'); impact(0.6); }
  }, 350);
  setTimeout(() => { if (ci === i) el.chapter.classList.remove('on'); }, 2300);
  setTimeout(() => { if (ci === i) { el.clock.hidden = ch.id !== 'night'; next(); } }, 3000);
}

function next() {
  const ch = CHAPTERS[ci];
  if (!ch) return;
  if (++li >= ch.lines.length) gotoChapter(ci + 1); else showLine(ch.lines[li]);
}

function advance(force) {
  if (!live || paused || locked || ended) return;
  if (performance.now() - shownAt < 700) return;
  if (wait && !force) return;
  next();
}

function finish() {
  ended = true;
  el.line.classList.remove('on'); el.hint.classList.remove('on');
  setTimeout(() => { document.body.classList.remove('live'); el.after.hidden = false; if (xr) xr.end(); }, 2500);
}

// ---------- touch ----------
function ripple(x, y, strength) {
  const r = ripples[ri]; ri = (ri + 1) % 8;
  r.x = (x - innerWidth / 2) / innerHeight; r.y = (innerHeight / 2 - y) / innerHeight; r.age = 0;
  r.w = strength * (1 - P.numb * 0.93);
  r.dir = mode === 'space' ? [...space.ptr] : null;
  sound.touch(r.dir ? 0.5 + Math.atan2(r.dir[0], -r.dir[2]) / Math.PI : x / innerWidth, strength, P, r.dir);
  if (wait === 'touch' && ++touches >= 5) { wait = null; locked = true; setTimeout(next, 1600); }
}

addEventListener('pointermove', (e) => {
  ptr.travel += Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y);
  ptr.x = e.clientX; ptr.y = e.clientY;
  if (live && !paused && !ended && ptr.travel > 150) { ptr.travel = 0; ripple(ptr.cx, ptr.cy, 0.6); }
});
addEventListener('pointerdown', (e) => {
  if (!live || paused || ended || e.target.closest('.panel')) return;
  ptr.x = e.clientX; ptr.y = e.clientY;
  if (e.pointerType !== 'mouse') { ptr.cx = ptr.x; ptr.cy = ptr.y; }
  press();
});
addEventListener('pointerup', (e) => {
  if (!holding && ((mode === 'flat' && e.target === el.pill) || e.target.closest('.panel'))) return;
  release();
});
// a click, a tap, or a trigger pull
function press() {
  if (!live || paused || ended) return;
  ripple(ptr.x, ptr.y, 1);
  if (wait === 'hold') { holding = true; holdT = 0; }
}
function release() {
  if (holding) { holding = false; holdT = 0; return; }
  if (mode === 'space' && wait === 'take') return take();
  if (xr && wait === 'choice') return choose(space.ptr[0] < 0);     // in a headset: point left for yes, right for no
  advance(false);
}
addEventListener('contextmenu', (e) => { if (live) e.preventDefault(); });
// the light becomes the pill; you take it; what comes back is a ring
function take() {
  if (wait !== 'take') return;
  wait = null; el.pill.hidden = true; locked = true;
  T.pill = 0; T.warm = 0.75;
  sound.cue('swallow'); impact(1);
  el.line.classList.remove('on'); el.hint.classList.remove('on');
  setTimeout(next, 2600);
}
el.pill.addEventListener('click', take);
// the one thing the viewer gets that the people this is about do not
function choose(yes) {
  if (wait !== 'choice' || locked) return;
  const ch = CHAPTERS[ci];
  ch.lines = ch.lines.slice(0, li + 1).concat(yes ? line.yes : line.no);
  wait = null; el.choice.hidden = true;
  next();
}
$('yes').onclick = () => choose(true);
$('no').onclick = () => choose(false);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && live && !ended) return setQuiet(!paused);
  if (e.target.closest('.panel')) return;
  if (wait === 'choice') { if (/^y$/i.test(e.key)) choose(true); else if (/^n$/i.test(e.key)) choose(false); return; }
  if ([' ', 'Enter', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    if (wait === 'take') return take();
    holding = false;
    advance(true);
  }
});

// ---------- quiet room ----------
function setQuiet(on) {
  paused = on; sound.quiet(on);
  el.quiet.hidden = !on; el.stage.hidden = on;
  document.body.classList.toggle('live', !on);
}
$('resume').onclick = () => setQuiet(false);
$('leave').onclick = () => { el.quiet.hidden = true; ended = true; el.after.hidden = false; };
$('again').onclick = () => location.reload();

// ---------- threshold ----------
$('gentle').checked = params.has('gentle') || matchMedia('(prefers-reduced-motion: reduce)').matches;
let canVR = false;
navigator.xr?.isSessionSupported?.('immersive-vr').then((ok) => {
  canVR = ok;
  if (ok) { $('enter3d').textContent = 'Enter in VR'; $('note3d').textContent = 'Headset detected. Trigger or pinch to go on. Take the headset off to stop.'; }
}).catch(() => {});

$('enter').onclick = () => begin('flat');
$('enter3d').onclick = async () => {
  try { space = createSpace($('gl3'), el); } catch (e) { console.error(e); }
  if (!space) return begin('flat');
  if (canVR) {
    try {
      xr = await space.startXR({
        onPress: press, onRelease: release,
        onEnd: () => { xr = null; document.body.classList.remove('headset'); if (live && !ended) setQuiet(true); requestAnimationFrame(tick); },
      });
      xr.requestAnimationFrame(tick);
      document.body.classList.add('headset');
    } catch (e) { console.error(e); xr = null; }
  }
  begin('space');
};

function begin(m) {
  mode = m;
  document.body.classList.toggle('space', m === 'space');
  K = $('gentle').checked ? 0.5 : 1;
  sound.start(K < 1);
  if (!params.has('c') && !xr) document.documentElement.requestFullscreen?.().catch(() => {});
  el.threshold.hidden = true; el.stage.hidden = false;
  document.body.classList.add('live');
  live = true;
  const start = Math.max(0, CHAPTERS.findIndex((c) => c.id === params.get('c')));
  gotoChapter(start);
}

// ---------- frame ----------
let last = performance.now(), time = 0;
function tick(nowMs, xrFrame) {
  if (xr && !xrFrame) return;          // the headset drives the clock while it is on
  const dt = Math.min(0.1, (nowMs - last) / 1000); last = nowMs; time += dt;
  const ease = 1 - Math.exp(-dt / 2.2);
  const snap = 1 - Math.exp(-dt / 0.6), hollowing = 1 - Math.exp(-dt / 1.5);
  for (const k of KEYS) P[k] += (T[k] - P[k]) * (k === 'pill' ? snap : k === 'hollow' ? hollowing : ease);
  shock += dt;
  if (clockNow < clockTo) {            // the hours go by without you
    clockNow = Math.min(clockTo, clockNow + dt * Math.max(60, (clockTo - clockNow) * 2.5));
    const m = Math.floor(clockNow) % 1440;
    el.clockTime.textContent = `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}`;
    if (clockNow >= clockTo) clockNow = clockTo % 1440;
  }
  const restless = holding ? Math.min(1, holdT / 4) : 0;
  quiet += ((paused ? 1 : 0) - quiet) * (1 - Math.exp(-dt * 6));

  if (!paused) sound.update(P, dt, restless);
  if (sound.beat) { beat = 1; sound.beat = 0; }
  if (sound.zap) { zap = 1; zapY = Math.random() * 0.7 - 0.35; sound.zap = 0; }
  if (sound.kick) { kick = 1; sound.kick = 0; impact(0.8); }
  beat *= Math.exp(-dt * 7); zap *= Math.exp(-dt * 14); kick *= Math.exp(-dt * 3.5);

  // the instruction is to hold still; the body declines
  if (holding && !paused) {
    holdT += dt;
    if (holdT > 5.5) { holding = false; wait = null; next(); }
  }
  // behind glass, your hand arrives after you send it
  const follow = 1 - Math.exp(-dt * (30 + (1.7 - 30) * P.glass));
  ptr.cx += (ptr.x - ptr.cx) * follow; ptr.cy += (ptr.y - ptr.cy) * follow;
  const jit = (P.wired * 5 + restless * 22 + kick * 14) * K;
  const jx = (Math.sin(time * 53) + Math.sin(time * 87.3)) * jit, jy = (Math.sin(time * 61.7) + Math.sin(time * 79.1)) * jit;
  el.cursor.style.transform = `translate(${ptr.cx + jx}px, ${ptr.cy + jy}px)`;

  const amp = (P.wired * 0.0035 + restless * 0.011 + kick * 0.02) * K;
  const shake = [(Math.sin(time * 31) + Math.sin(time * 47.3)) * amp, (Math.sin(time * 37.1) + Math.sin(time * 43.7)) * amp];

  for (const r of ripples) if (r.w > 0) { r.age += dt; if (r.age > 4) r.w = 0; }

  const s = document.documentElement.style;
  s.setProperty('--fog', P.fog.toFixed(3)); s.setProperty('--glass', P.glass.toFixed(3));
  s.setProperty('--numb', (P.numb * (1 - P.ember * 0.5)).toFixed(3));

  // fog takes words; signal makes them mean too much; some lines rewrite themselves
  if (live && !paused && line && !locked) {
    wordTimer -= dt;
    if (wordTimer <= 0) {
      wordTimer = 0.8;
      for (const w of el.line.children) {
        w.classList.toggle('gone', Math.random() < P.fog * 0.3);
        w.classList.toggle('sig', Math.random() < P.signal * 0.13);
      }
    }
    if (line.alt) {
      altTimer -= dt;
      if (altTimer <= 0) { altTimer = 1.9; setText(line.alt[altI++ % line.alt.length]); }
    }
  }

  const st = { t: time, P, shake, ripples, beat: beat * K, zap: zap * K, zapY, quiet, shock, shockAmp,
    ptr: [(ptr.cx - innerWidth / 2) / innerHeight, (innerHeight / 2 - ptr.cy) / innerHeight] };
  if (mode === 'space') {
    sweep += space.frame(dt, ptr, P.glass, xrFrame);
    if (sweep > 0.35) { sweep = 0; if (live && !paused && !ended) ripple(ptr.x, ptr.y, 0.6); }
    sound.listen(space.fwd, space.up);
    space.render(st, xrFrame);
  } else visual.render(st);
  (xr || window).requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// for development and testing
window.__nlh = { P, T, next: () => advance(true), goto: gotoChapter, get space() { return space; } };
