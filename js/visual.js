// One full-screen fragment shader. Every symptom is a uniform.

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes, uPtr, uShake;
uniform float uT, uWarm, uNumb, uFlat, uFog, uNight, uWired, uGlass, uSignal, uGrief, uEmber;
uniform float uBeat, uZap, uZapY, uQuiet, uPill, uHollow, uShock, uShockAmp;
uniform vec4 uRip[8];

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// detail: fog removes the fine octaves, so the world loses its edges
float fbm(vec2 p, float detail){
  float a = .5, s = 0.;
  for (int i = 0; i < 5; i++) { s += a * (i < 2 ? 1. : detail) * noise(p); p = p * 2.03 + vec2(17., 9.); a *= .5; }
  return s;
}
float under(float e, float w, float x){ return 1. - smoothstep(e - w, e + w, x); }

vec3 scene(vec2 p){
  float t = uT * .05;
  float detail = 1. - uFog * .92;
  vec2 q = vec2(fbm(p * 1.2 + vec2(0., t), detail), fbm(p * 1.2 + vec2(5.2, -t * 1.3), detail));
  float f = fbm(p * 1.5 + q * 1.8 + vec2(t * .7, 0.), detail);

  vec3 deep = vec3(.045, .055, .095), teal = vec3(.09, .30, .34), amber = vec3(.96, .58, .24), rose = vec3(.82, .30, .37);
  vec3 col = mix(deep, teal, smoothstep(.2, .7, f));
  col = mix(col, rose, smoothstep(.45, .9, q.x * f * 2.) * .6);
  col = mix(col, amber, smoothstep(.55, .95, f + q.y * .3) * .7);
  col *= mix(.38, 1., uWarm);

  // signal: the field organises itself around you, and starts looking back
  if (uSignal > .01) {
    float r = length(p - uPtr);
    float rings = .5 + .5 * sin(r * 38. - uT * 1.6 + f * 6.);
    col = mix(col, col * (.55 + .9 * rings), uSignal * .8);
    vec2 g = p * 2.6, id = floor(g), c = fract(g) - .5;
    float present = smoothstep(.62, .72, noise(vec2(hash(id) * 50., uT * .08)) + uSignal * .38 - .2);
    float blink = smoothstep(0., .06, abs(sin(uT * .31 + hash(id) * 40.)) - .02);
    float lid = .2 * (1. - pow(abs(c.x) / .34, 2.)) * blink;
    float eye = under(0., .012, abs(c.y) - lid) * step(abs(c.x), .34);
    vec2 look = normalize(uPtr - (id + .5) / 2.6 + 1e-4) * .07;
    float d = length(c - look);
    vec3 ec = mix(col * 1.9 + .07, col * .5, under(.1, .01, d));   // made of the same stuff as the world
    ec = mix(ec, vec3(0.), under(.05, .006, d));
    col = mix(col, ec, eye * present * uSignal * .8);
  }

  // night and grief take the world; the self is drawn after, so something of it stays
  col = mix(col, col * vec3(.08, .1, .18) + vec3(.004, .006, .012), uNight);
  col *= 1. - uGrief * .93;

  // the self
  float breath = 1. + .04 * sin(uT * .8) + uBeat * .03;
  float R = mix(.2, .13, uGrief) * (1. - uNight * .4) * breath;
  float rr = mix(R, .085, uPill);
  float d = length(p);
  float sd = length(vec2(max(abs(p.x) - uPill * .17, 0.), p.y)) - rr;       // circle to capsule
  float dead = uNumb;
  vec3 selfc = mix(vec3(1., .72, .42), vec3(.4, .41, .43), dead) * (1. - uNight * .6) * (1. - uGrief * .55);
  vec3 pillc = mix(vec3(.98, .97, .94), vec3(.62, .74, .9), smoothstep(-.004, .004, p.x)) * (.9 + .1 * smoothstep(.0, -.06, sd));
  float hole = under(uHollow * (rr - .014), .006, d) * smoothstep(.02, .1, uHollow);  // emptied from the centre out
  float glow = exp(-max(sd, 0.) * mix(5., 24., max(dead, uGrief * .8)));
  col += mix(selfc, vec3(.85, .9, 1.), uPill) * glow * mix(.55, .1, dead) * (1. - hole * .9) * (1. - uPill * .45);
  float inner = fbm(p * 6. + q * 2. + uT * .1, 1.) * (1. - uPill);
  col = mix(col, mix(selfc * (.72 + .4 * inner), pillc, uPill), under(0., .008, sd) * (1. - hole));
  // what stays lit, inside the ring
  col += vec3(1., .5, .2) * uEmber * (exp(-d * 30.) * 1.3 + exp(-d * 7.) * .22) * (1. + uBeat * .5);

  // touch
  for (int i = 0; i < 8; i++) {
    vec4 r = uRip[i];
    if (r.w <= 0.) continue;
    float ring = exp(-pow((length(p - r.xy) - r.z * .55) * 14., 2.)) * r.w * exp(-r.z * 1.4);
    col += mix(vec3(1., .75, .5), vec3(.55), uNumb) * ring * .8;
  }
  col += vec3(1., .8, .6) * exp(-length(p - uPtr) * 9.) * .32 * (1. - uNumb) * (1. - uNight * .7);
  return col;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * uRes) / uRes.y + uShake;
  // impact: a pressure wave through the whole field
  float sw = exp(-pow((length(uv) - uShock * .9) * 8., 2.)) * exp(-uShock * 1.5) * uShockAmp;
  uv += normalize(uv + 1e-5) * sw * .06;
  float gs = 1. + uGlass * .55;
  vec2 p = uv * gs;
  vec3 col = scene(p);
  if (uWired > .3) col.r = scene(p + vec2((uWired - .3) * .007 * (1. + uBeat * 2.5), 0.)).r;   // nerves misfiring
  col += col * sw * .8;

  if (uGlass > .01) {
    col = mix(col, scene(p + vec2(.035, .012) * uGlass), .35 * uGlass);   // a second, misaligned world
    vec2 a = abs(uv), lim = vec2(uRes.x / uRes.y * .5, .5) * (1. - uGlass * .24);
    float m = under(lim.x, .004, a.x) * under(lim.y, .004, a.y);
    col = col * mix(1., m, min(uGlass * 1.5, 1.)) + vec3(.02, .022, .03) * (1. - m) * uGlass;
    float sheen = pow(.5 + .5 * sin((uv.x + uv.y) * 2.2 + .6), 6.);
    col += vec3(.6, .7, .8) * sheen * .05 * uGlass * m;
  }

  float l = dot(col, vec3(.299, .587, .114));
  col = mix(col, vec3(l), clamp(uFlat + uNumb * .3, 0., 1.));
  col = mix(col, vec3(.5 * l + .15), uFlat * .45);

  float haze = fbm(uv * 1.3 + vec2(uT * .02, 0.), 0.);
  col = mix(col, vec3(.35, .36, .38) * (.7 + .6 * haze), uFog * .72);

  // a thin jolt, never a full-field flash
  float zy = abs(uv.y - uZapY + (noise(vec2(uv.x * 30., uT * 40.)) - .5) * .05);
  col += vec3(.7, .8, 1.) * uZap * under(.003, .002, zy);

  float grain = hash(uv * uRes.y * .5 + fract(uT) * 91.);
  col += vec3(.03, .035, .06) * grain * uNight * .5 + (grain - .5) * .025;
  col *= clamp(1. - dot(uv, uv) * (.55 + uBeat * .25 * uWired), 0., 1.);
  col = mix(col, vec3(.05, .055, .065), uQuiet);
  o = vec4(max(col, 0.), 1.);
}`;

const NAMES = ['uRes', 'uPtr', 'uShake', 'uT', 'uWarm', 'uNumb', 'uFlat', 'uFog', 'uNight', 'uWired', 'uGlass',
  'uSignal', 'uGrief', 'uEmber', 'uBeat', 'uZap', 'uZapY', 'uQuiet', 'uRip', 'uPill', 'uHollow', 'uShock', 'uShockAmp'];

export function createVisual(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) return { ok: false, render() {} };
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(NAMES.map((n) => [n, gl.getUniformLocation(prog, n)]));
  const rip = new Float32Array(32);

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  addEventListener('resize', resize); resize();

  return {
    ok: true,
    // s: { t, P, ptr:[u,v], shake:[x,y], ripples:[{x,y,age,w}], beat, zap, zapY, quiet }
    render(s) {
      const P = s.P, gs = 1 + P.glass * 0.55;
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uPtr, s.ptr[0] * gs, s.ptr[1] * gs);
      gl.uniform2f(U.uShake, s.shake[0], s.shake[1]);
      gl.uniform1f(U.uT, s.t);
      gl.uniform1f(U.uWarm, P.warm); gl.uniform1f(U.uNumb, P.numb); gl.uniform1f(U.uFlat, P.flat);
      gl.uniform1f(U.uFog, P.fog); gl.uniform1f(U.uNight, P.night); gl.uniform1f(U.uWired, P.wired);
      gl.uniform1f(U.uGlass, P.glass); gl.uniform1f(U.uSignal, P.signal); gl.uniform1f(U.uGrief, P.grief);
      gl.uniform1f(U.uEmber, P.ember);
      gl.uniform1f(U.uBeat, s.beat); gl.uniform1f(U.uZap, s.zap); gl.uniform1f(U.uZapY, s.zapY);
      gl.uniform1f(U.uQuiet, s.quiet);
      gl.uniform1f(U.uPill, P.pill); gl.uniform1f(U.uHollow, P.hollow);
      gl.uniform1f(U.uShock, s.shock); gl.uniform1f(U.uShockAmp, s.shockAmp);
      s.ripples.forEach((r, i) => { rip[i * 4] = r.x * gs; rip[i * 4 + 1] = r.y * gs; rip[i * 4 + 2] = r.age; rip[i * 4 + 3] = r.w; });
      gl.uniform4fv(U.uRip, rip);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
