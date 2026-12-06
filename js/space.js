// The same piece, around you. One ray shader, drawn once per eye in a headset (WebXR)
// or once for a look-around camera on a flat screen. Every pixel is a direction.

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec4 uVP;
uniform mat4 uInvProj, uView;
uniform vec3 uEye, uHead, uPtr;
uniform vec2 uShake;
uniform float uT, uWarm, uNumb, uFlat, uFog, uNight, uWired, uGlass, uSignal, uGrief, uEmber;
uniform float uBeat, uZap, uZapY, uQuiet, uPill, uHollow, uShock, uShockAmp;
uniform vec4 uRip[8];      // direction, age
uniform float uRipW[8];
uniform sampler2D uText;
uniform float uTextOn;

float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec3 p, float detail){
  float a = .5, s = 0.;
  for (int i = 0; i < 4; i++) { s += a * (i < 2 ? 1. : detail) * noise(p); p = p * 2.03 + vec3(17., 9., 4.); a *= .5; }
  return s;
}
float under(float e, float w, float x){ return 1. - smoothstep(e - w, e + w, x); }
float ang(vec3 a, vec3 b){ return acos(clamp(dot(a, b), -1., 1.)); }

vec3 scene(vec3 ro, vec3 rd){
  float t = uT * .05;
  float detail = 1. - uFog * .92;
  vec3 s = rd * 1.7;
  vec2 q = vec2(fbm(s + vec3(0., t, 0.), detail), fbm(s + vec3(5.2, -t * 1.3, 1.7), detail));
  float f = fbm(s * 1.25 + vec3(q * 1.8, 0.) + vec3(t * .7, 0., 0.), detail);

  vec3 deep = vec3(.045, .055, .095), teal = vec3(.09, .30, .34), amber = vec3(.96, .58, .24), rose = vec3(.82, .30, .37);
  vec3 col = mix(deep, teal, smoothstep(.2, .7, f));
  col = mix(col, rose, smoothstep(.45, .9, q.x * f * 2.) * .6);
  col = mix(col, amber, smoothstep(.55, .95, f + q.y * .3) * .7);
  col *= mix(.38, 1., uWarm);

  float pa = ang(rd, uPtr);

  // signal: rings close around where you point; eyes open on every side, behind you too
  if (uSignal > .01) {
    float rings = .5 + .5 * sin(pa * 38. - uT * 1.6 + f * 6.);
    col = mix(col, col * (.55 + .9 * rings), uSignal * .8);
    vec2 sph = vec2(atan(rd.x, -rd.z), asin(clamp(rd.y, -1., 1.)));
    vec2 g = sph * 4.4, id = floor(g), c = fract(g) - .5;
    float h = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
    float present = smoothstep(.62, .72, noise(vec3(h * 50., uT * .08, 3.)) + uSignal * .38 - .2) * under(1.1, .1, abs(sph.y));
    float blink = smoothstep(0., .06, abs(sin(uT * .31 + h * 40.)) - .02);
    float lid = .2 * (1. - pow(abs(c.x) / .34, 2.)) * blink;
    float eye = under(0., .012, abs(c.y) - lid) * step(abs(c.x), .34);
    vec2 psph = vec2(atan(uPtr.x, -uPtr.z), asin(clamp(uPtr.y, -1., 1.)));
    vec2 look = normalize(psph - (id + .5) / 4.4 + 1e-4) * .07;
    float d = length(c - look);
    vec3 ec = mix(col * 1.9 + .07, col * .5, under(.1, .01, d));
    ec = mix(ec, vec3(0.), under(.05, .006, d));
    col = mix(col, ec, eye * present * uSignal * .8);
  }

  col = mix(col, col * vec3(.08, .1, .18) + vec3(.004, .006, .012), uNight);
  col *= 1. - uGrief * .93;

  // the self: a light two metres in front of you
  if (rd.z < -.001) {
    vec3 hit = ro + rd * ((-2. - ro.z) / rd.z);
    vec2 p = hit.xy * .5;
    float breath = 1. + .04 * sin(uT * .8) + uBeat * .03;
    float R = mix(.2, .13, uGrief) * (1. - uNight * .4) * breath;
    float rr = mix(R, .085, uPill);
    float d = length(p);
    float sd = length(vec2(max(abs(p.x) - uPill * .17, 0.), p.y)) - rr;
    float dead = uNumb;
    vec3 selfc = mix(vec3(1., .72, .42), vec3(.4, .41, .43), dead) * (1. - uNight * .6) * (1. - uGrief * .55);
    vec3 pillc = mix(vec3(.98, .97, .94), vec3(.62, .74, .9), smoothstep(-.004, .004, p.x)) * (.9 + .1 * smoothstep(.0, -.06, sd));
    float hole = under(uHollow * (rr - .014), .006, d) * smoothstep(.02, .1, uHollow);
    float glow = exp(-max(sd, 0.) * mix(5., 24., max(dead, uGrief * .8)));
    col += mix(selfc, vec3(.85, .9, 1.), uPill) * glow * mix(.55, .1, dead) * (1. - hole * .9) * (1. - uPill * .45);
    float inner = fbm(vec3(p * 6. + q * 2., uT * .1), 1.) * (1. - uPill);
    col = mix(col, mix(selfc * (.72 + .4 * inner), pillc, uPill), under(0., .008, sd) * (1. - hole));
    col += vec3(1., .5, .2) * uEmber * (exp(-d * 30.) * 1.3 + exp(-d * 7.) * .22) * (1. + uBeat * .5);
  }

  // touch: rings spreading across the sky from where you pointed
  for (int i = 0; i < 8; i++) {
    if (uRipW[i] <= 0.) continue;
    float ring = exp(-pow((ang(rd, uRip[i].xyz) - uRip[i].w * .55) * 14., 2.)) * uRipW[i] * exp(-uRip[i].w * 1.4);
    col += mix(vec3(1., .75, .5), vec3(.55), uNumb) * ring * .8;
  }
  col += vec3(1., .8, .6) * exp(-pa * 9.) * .32 * (1. - uNumb) * (1. - uNight * .7);
  col += vec3(1., .88, .75) * under(.003, .0015, abs(pa - .014)) * .7;        // where your hand is
  return col;
}

void main(){
  vec2 ndc = (gl_FragCoord.xy - uVP.xy) / uVP.zw * 2. - 1.;
  vec4 v = uInvProj * vec4(ndc, -1., 1.);
  vec3 vd = normalize(v.xyz / v.w);
  vec2 tv = vd.xy / -vd.z;                       // tangent-plane coordinates of this eye
  vd = normalize(vd + vec3(uShake, 0.));
  vec3 rd = mat3(uView) * vd;
  vec3 ro = mix(uEye, uHead, uGlass);            // behind glass both eyes see one flat picture
  vec3 front = normalize(vec3(0., 0., -2.) - ro);

  float sw = exp(-pow((ang(rd, front) - uShock * 1.5) * 5., 2.)) * exp(-uShock * 1.5) * uShockAmp;
  rd = normalize(rd + (rd - front) * sw * .09);

  vec3 col = scene(ro, rd);
  if (uWired > .3) col.r = scene(ro, normalize(rd + mat3(uView) * vec3((uWired - .3) * .007 * (1. + uBeat * 2.5), 0., 0.))).r;
  col += col * sw * .8;

  if (uGlass > .01) {
    col = mix(col, scene(ro, normalize(rd + mat3(uView) * vec3(.035, .012, 0.) * uGlass)), .35 * uGlass);
    vec2 a = abs(tv), lim = vec2(.95, .6) * (1.35 - uGlass * .5);
    float m = under(lim.x, .004, a.x) * under(lim.y, .004, a.y);     // a pane fixed to your face
    col = col * mix(1., m, min(uGlass * 1.5, 1.)) + vec3(.02, .022, .03) * (1. - m) * uGlass;
    col += vec3(.6, .7, .8) * pow(.5 + .5 * sin((tv.x + tv.y) * 2.2 + .6), 6.) * .05 * uGlass * m;
  }

  float l = dot(col, vec3(.299, .587, .114));
  col = mix(col, vec3(l), clamp(uFlat + uNumb * .3, 0., 1.));
  col = mix(col, vec3(.5 * l + .15), uFlat * .45);
  float haze = fbm(rd * 1.3 + vec3(uT * .02, 0., 0.), 0.);
  col = mix(col, vec3(.35, .36, .38) * (.7 + .6 * haze), uFog * .72);

  float zy = abs(rd.y - uZapY + (noise(vec3(atan(rd.x, -rd.z) * 9., uT * 40., 0.)) - .5) * .05);
  col += vec3(.7, .8, 1.) * uZap * under(.003, .002, zy);

  float grain = hash(vec3(gl_FragCoord.xy, fract(uT) * 91.));
  col += vec3(.03, .035, .06) * grain * uNight * .5 + (grain - .5) * .025;
  col *= clamp(1. - dot(tv, tv) * (.3 + uBeat * .25 * uWired), 0., 1.);

  // the words, on a plane below the light
  if (uTextOn > .5 && rd.z < -.001) {
    vec3 h = uEye + rd * ((-1.9 - uEye.z) / rd.z);
    vec2 uv = vec2((h.x + 1.1) / 2.2, (h.y + 1.4) / 1.1);
    if (uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) {
      vec4 tx = texture(uText, uv);
      col = col * (1. - tx.a * (1. - uGlass * .3)) + tx.rgb * (1. - uGlass * .3);
    }
  }
  col = mix(col, vec3(.05, .055, .065), uQuiet);
  o = vec4(max(col, 0.), 1.);
}`;

const F1 = ['uT', 'uWarm', 'uNumb', 'uFlat', 'uFog', 'uNight', 'uWired', 'uGlass', 'uSignal', 'uGrief', 'uEmber',
  'uBeat', 'uZap', 'uZapY', 'uQuiet', 'uPill', 'uHollow', 'uShock', 'uShockAmp'];
const NAMES = [...F1, 'uVP', 'uInvProj', 'uView', 'uEye', 'uHead', 'uPtr', 'uShake', 'uRip', 'uRipW', 'uText', 'uTextOn'];

function perspective(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
  return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
}
function invert(m) {
  const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m;
  const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11,
    b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30,
    b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
  const d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
  return [
    (a11 * b11 - a12 * b10 + a13 * b09) * d, (a02 * b10 - a01 * b11 - a03 * b09) * d, (a31 * b05 - a32 * b04 + a33 * b03) * d, (a22 * b04 - a21 * b05 - a23 * b03) * d,
    (a12 * b08 - a10 * b11 - a13 * b07) * d, (a00 * b11 - a02 * b08 + a03 * b07) * d, (a32 * b02 - a30 * b05 - a33 * b01) * d, (a20 * b05 - a22 * b02 + a23 * b01) * d,
    (a10 * b10 - a11 * b08 + a13 * b06) * d, (a01 * b08 - a00 * b10 - a03 * b06) * d, (a30 * b04 - a31 * b02 + a33 * b00) * d, (a21 * b02 - a20 * b04 - a23 * b00) * d,
    (a11 * b07 - a10 * b09 - a12 * b06) * d, (a00 * b09 - a01 * b07 + a02 * b06) * d, (a31 * b01 - a30 * b03 - a32 * b00) * d, (a20 * b03 - a21 * b01 + a22 * b00) * d,
  ];
}
const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

// Paints the words into a texture, reading the same DOM the flat version shows.
function createPainter(dom) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
  const c = cv.getContext('2d');
  const serif = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif', mono = 'ui-monospace, Menlo, Consolas, monospace';
  let lineA = 0, chapA = 0;
  return {
    canvas: cv,
    paint(inHeadset, ptrX = 0) {
      lineA += ((dom.line.classList.contains('on') ? 1 : 0) - lineA) * 0.3;
      chapA += ((dom.chapter.classList.contains('on') ? 1 : 0) - chapA) * 0.25;
      c.clearRect(0, 0, 1024, 512);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.shadowColor = 'rgba(0,0,0,.95)'; c.shadowBlur = 14;
      if (!dom.clock.hidden) {
        c.globalAlpha = 1; c.fillStyle = '#c0282e'; c.font = `92px ${mono}`;
        c.fillText(dom.clockTime.textContent, 512, 70);
        c.fillStyle = '#6d7080'; c.font = `22px ${mono}`;
        c.fillText(dom.clockNight.textContent.toUpperCase().split('').join(' '), 512, 138);
      }
      if (chapA > 0.01) {
        c.globalAlpha = chapA; c.fillStyle = '#8f8b84'; c.font = `24px ${serif}`;
        c.fillText((dom.chapter.querySelector('.n')?.textContent || '').split('').join('  '), 512, 215);
        c.fillStyle = '#e9e4da'; c.font = `84px ${serif}`;
        c.fillText(dom.chapter.querySelector('.t')?.textContent || '', 512, 300);
      }
      if (lineA > 0.01) {
        const doctor = dom.line.classList.contains('doctor');
        c.font = doctor ? `34px ${mono}` : `46px ${serif}`;
        const lh = doctor ? 50 : 62, sp = c.measureText(' ').width;
        const rows = [[]]; let w = 0;
        for (const el of dom.line.children) {
          const word = { t: el.textContent, w: c.measureText(el.textContent).width, gone: el.classList.contains('gone'), sig: el.classList.contains('sig') };
          if (w + word.w > 900 && rows[rows.length - 1].length) { rows.push([]); w = 0; }
          rows[rows.length - 1].push(word); w += word.w + sp;
        }
        c.textAlign = 'left';
        rows.forEach((row, r) => {
          const total = row.reduce((s, x) => s + x.w, 0) + sp * (row.length - 1);
          let x = 512 - total / 2; const y = 300 + (r - (rows.length - 1) / 2) * lh;
          for (const word of row) {
            c.globalAlpha = lineA * (word.gone ? 0.04 : 1);
            c.fillStyle = word.sig ? '#f0a35a' : doctor ? '#b9c3cc' : '#e9e4da';
            c.fillText(word.t, x, y); x += word.w + sp;
          }
        });
        c.textAlign = 'center';
        if (!dom.choice.hidden) {
          c.font = `34px ${serif}`;
          for (const [word, x, on] of [['Y E S', 352, ptrX < 0], ['N O', 672, ptrX >= 0]]) {
            c.globalAlpha = lineA * (on ? 1 : 0.45); c.fillStyle = on ? '#f0a35a' : '#e9e4da'; c.fillText(word, x, 420);
          }
        }
        const hint = dom.choice.hidden ? dom.hint.textContent : 'point · trigger', said = inHeadset
          ? ({ 'move · touch': 'point · trigger', 'press and hold': 'hold the trigger', '·': 'trigger' }[hint] ?? hint) : hint;
        c.globalAlpha = lineA * 0.4; c.fillStyle = '#8f8b84'; c.font = `20px ${serif}`;
        c.fillText(said.toUpperCase().split('').join(' '), 512, 470);
      }
      c.globalAlpha = 1;
    },
  };
}

export function createSpace(canvas, dom) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, xrCompatible: true });
  if (!gl) return null;
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(NAMES.map((n) => [n, gl.getUniformLocation(prog, n)]));

  const painter = createPainter(dom);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(U.uText, 0);
  let paintT = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
  };
  addEventListener('resize', resize); resize();

  const rip = new Float32Array(32), ripW = new Float32Array(8);
  let session = null, ref = null, active = null, lastRaw = null;
  let yaw = 0, pitch = 0;
  const api = {
    ptr: [0, 0, -1],       // where the hand points (lagged behind glass)
    fwd: [0, 0, -1], up: [0, 1, 0],
    get inHeadset() { return !!session; },

    // Advance camera and pointer. Returns how far the hand swept this frame (radians, headset only).
    frame(dt, mouse, glass, xrFrame) {
      let raw, travel = 0;
      if (session && xrFrame) {
        const pose = xrFrame.getViewerPose(ref);
        if (pose) { const m = pose.transform.matrix; api.fwd = [-m[8], -m[9], -m[10]]; api.up = [m[4], m[5], m[6]]; }
        raw = api.fwd;
        const srcs = [...session.inputSources].filter((s) => s.targetRaySpace);
        const src = srcs.includes(active) ? active : srcs[0];
        const p = src && xrFrame.getPose(src.targetRaySpace, ref);
        if (p) { const m = p.transform.matrix; raw = norm([-m[8], -m[9], -m[10]]); }
        if (lastRaw) travel = Math.acos(Math.min(1, raw[0] * lastRaw[0] + raw[1] * lastRaw[1] + raw[2] * lastRaw[2]));
        lastRaw = raw;
      } else {
        // flat screen: the view leans toward wherever the hand goes
        const nx = mouse.x / innerWidth * 2 - 1, ny = 1 - mouse.y / innerHeight * 2;
        const k = 1 - Math.exp(-dt * 2.2);
        yaw += (-nx * 1.0 - yaw) * k; pitch += (ny * 0.6 - pitch) * k;
        api.view = camera(yaw, pitch);
        api.proj = perspective(1.15, canvas.width / canvas.height, 0.05, 50);
        const th = Math.tan(1.15 / 2), d = norm([nx * th * canvas.width / canvas.height, ny * th, -1]), m = api.view;
        raw = norm([m[0] * d[0] + m[4] * d[1] + m[8] * d[2], m[1] * d[0] + m[5] * d[1] + m[9] * d[2], m[2] * d[0] + m[6] * d[1] + m[10] * d[2]]);
        api.fwd = [-m[8], -m[9], -m[10]]; api.up = [m[4], m[5], m[6]];
      }
      const f = 1 - Math.exp(-dt * (30 + (1.7 - 30) * glass));
      api.ptr = norm([api.ptr[0] + (raw[0] - api.ptr[0]) * f, api.ptr[1] + (raw[1] - api.ptr[1]) * f, api.ptr[2] + (raw[2] - api.ptr[2]) * f]);
      return travel;
    },

    render(s, xrFrame) {
      paintT -= 1;
      gl.uniform1f(U.uTextOn, session ? 1 : 0);      // in a headset the words hang in the room; on a screen they stay on the glass
      if (session && paintT <= 0) {
        paintT = 4; painter.paint(!!session, api.ptr[0]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, painter.canvas);
      }
      const P = s.P;
      const vals = { uT: s.t, uWarm: P.warm, uNumb: P.numb, uFlat: P.flat, uFog: P.fog, uNight: P.night, uWired: P.wired,
        uGlass: P.glass, uSignal: P.signal, uGrief: P.grief, uEmber: P.ember, uBeat: s.beat, uZap: s.zap, uZapY: s.zapY,
        uQuiet: s.quiet, uPill: P.pill, uHollow: P.hollow, uShock: s.shock, uShockAmp: s.shockAmp };
      for (const n of F1) gl.uniform1f(U[n], vals[n]);
      const calm = session ? 0.4 : 1;                    // go easy on the inner ear
      gl.uniform2f(U.uShake, s.shake[0] * calm, s.shake[1] * calm);
      gl.uniform3fv(U.uPtr, api.ptr);
      s.ripples.forEach((r, i) => {
        const d = r.dir || [0, 0, -1];
        rip[i * 4] = d[0]; rip[i * 4 + 1] = d[1]; rip[i * 4 + 2] = d[2]; rip[i * 4 + 3] = r.age; ripW[i] = r.dir ? r.w : 0;
      });
      gl.uniform4fv(U.uRip, rip); gl.uniform1fv(U.uRipW, ripW);

      const draw = (vp, proj, view, eye, head) => {
        gl.viewport(vp[0], vp[1], vp[2], vp[3]);
        gl.uniform4fv(U.uVP, vp);
        gl.uniformMatrix4fv(U.uInvProj, false, invert(proj)); gl.uniformMatrix4fv(U.uView, false, view);
        gl.uniform3fv(U.uEye, eye); gl.uniform3fv(U.uHead, head);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      if (session && xrFrame) {
        const pose = xrFrame.getViewerPose(ref); if (!pose) return;
        const layer = session.renderState.baseLayer, hp = pose.transform.position;
        gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
        for (const view of pose.views) {
          const vp = layer.getViewport(view), e = view.transform.position;
          draw([vp.x, vp.y, vp.width, vp.height], view.projectionMatrix, view.transform.matrix, [e.x, e.y, e.z], [hp.x, hp.y, hp.z]);
        }
      } else if (api.view) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        draw([0, 0, canvas.width, canvas.height], api.proj, api.view, [0, 0, 0], [0, 0, 0]);
      }
    },

    async startXR({ onPress, onRelease, onEnd }) {
      session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['hand-tracking'] });
      await gl.makeXRCompatible();
      const layer = new XRWebGLLayer(session, gl, { antialias: false, framebufferScaleFactor: 0.7 });
      if ('fixedFoveation' in layer) layer.fixedFoveation = 1;
      await session.updateRenderState({ baseLayer: layer });
      ref = await session.requestReferenceSpace('local');
      session.addEventListener('selectstart', (e) => { active = e.inputSource; onPress(); });
      session.addEventListener('selectend', onRelease);
      session.addEventListener('end', () => { session = null; ref = null; lastRaw = null; onEnd(); });
      return session;
    },
  };

  function camera(y, p) {
    const c = Math.cos(y), s = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p);
    return [c, 0, -s, 0, sp * s, cp, sp * c, 0, cp * s, -sp, cp * c, 0, 0, 0, 0, 1];
  }
  return api;
}
