import { gsap } from "@/lib/motion";

/** A stroke that has taken the steam off, in CSS pixels. */
type Stroke = { x0: number; y0: number; x1: number; y1: number; width: number; born: number; life: number };
type Drop = { x: number; y: number; r: number; speed: number; rest: number; bead: number; trail?: Stroke };

const vertex = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = vec2(p.x, -p.y) * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

/** The products' own colours, as lights out in the dark: red, green, blue. */
const COLOURS = [[0.95, 0.12, 0.38], [0.98, 0.74, 0.12], [0.93, 0.42, 0.68], [0.98, 0.46, 0.1], [0.16, 0.36, 1], [0.08, 0.72, 0.9]];
const LIGHTS = 11;
/** The same scatter every time: a number from 0 to 1 for a light and a purpose. */
const scatter = (n: number, salt: number) => (Math.abs(Math.sin(n * 127.1 + salt * 311.7)) * 43758.5453) % 1;

const fragment = `#version 300 es
#define LIGHTS ${LIGHTS}
precision highp float;
in vec2 uv; out vec4 result;
uniform vec2 uSize; uniform float uTime; uniform float uWide;
uniform sampler2D uPacks, uWiped, uDrops;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
uniform vec4 uLight[LIGHTS]; // x, y, radius, brightness
uniform vec3 uTint[LIGHTS];
vec3 night(vec2 at, float soft) {
  vec2 shape = uWide > 0.5 ? vec2(uSize.x / uSize.y, 1.0) : vec2(1.0, uSize.y / uSize.x);
  vec3 c = mix(vec3(0.012, 0.035, 0.085), vec3(0.03, 0.085, 0.17), at.y);
  for (int i = 0; i < LIGHTS; i++) {
    vec4 l = uLight[i];
    vec2 to = (at - l.xy) * shape;
    float d2 = dot(to, to), r = l.z;
    if (d2 > r * r * 30.0) continue;
    c += uTint[i] * l.w * (0.30 * smoothstep(r + soft, r - soft, sqrt(d2)) + 0.10 * exp(-d2 / (r * r * 9.0)));
  }
  return c;
}
void main() {
  vec4 drop = texture(uDrops, uv);
  float wet = smoothstep(0.35, 0.65, drop.a);
  // The edge of a wiped patch is ragged, the way water draws together.
  vec2 rag = (vec2(noise(uv * uSize / 22.0), noise(uv * uSize / 22.0 + 40.0)) - 0.5) * 14.0 / uSize;
  float wiped = texture(uWiped, uv + rag).r;
  float steam = 1.0 - smoothstep(0.12, 0.72, wiped);
  steam *= 0.88 + 0.12 * noise(uv * uSize / 160.0 + 3.0);

  vec4 pack = texture(uPacks, uv);
  vec3 clear = night(uv, 0.012) * (1.0 - pack.a) + pack.rgb;

  vec4 far = vec4(0.0);
  for (int i = 0; i < 14; i++) {
    float a = float(i) * 2.39996 + hash(uv * uSize) * 1.2;
    far += textureLod(uPacks, uv + vec2(cos(a), sin(a)) * sqrt((float(i) + 0.5) / 14.0) * 34.0 / uSize, 4.0);
  }
  far /= 14.0;
  vec3 milky = night(uv, 0.07) * (1.0 - far.a) + far.rgb * 0.95;
  float fine = hash(floor(uv * uSize * 0.7));
  milky = mix(milky, vec3(0.17, 0.25, 0.36), 0.26) + (fine - 0.5) * 0.028;
  vec3 c = mix(clear, milky, steam);
  // Water gathers along the edge of what was wiped.
  c += vec3(0.10, 0.13, 0.16) * smoothstep(0.1, 0.35, wiped) * smoothstep(0.75, 0.4, wiped) * 0.28;

  if (wet > 0.0) {
    vec2 n = (drop.rg - 0.5) * 2.0;
    vec2 to = clamp(uv - n * vec2(0.09), 0.0, 1.0);
    vec4 seen = textureLod(uPacks, to, 2.0);
    vec3 lens = (night(to, 0.03) * (1.0 - seen.a) + seen.rgb) * 1.25;
    lens *= 1.0 - 0.6 * smoothstep(0.55, 1.0, length(n));
    lens += vec3(0.85, 0.93, 1.0) * pow(max(dot(n, vec2(-0.55, -0.72)), 0.0), 5.0) * 1.1;
    lens += vec3(0.16, 0.22, 0.3) * smoothstep(0.3, 1.0, n.y);
    c = mix(c, lens, wet);
  }
  // Darker where the words are.
  float words = uWide > 0.5 ? smoothstep(0.62, 0.1, uv.x) : smoothstep(0.62, 0.35, uv.y);
  c *= 1.0 - 0.5 * words;
  c *= 1.0 - 0.6 * smoothstep(0.80, 1.0, uv.y);
  result = vec4(c + (hash(uv * uSize + fract(uTime)) - 0.5) / 70.0, 1.0);
}`;

/** One water drop as a lens: red and green hold the slope of its surface. */
function dropSprite() {
  const n = 64;
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = n;
  const ctx = sprite.getContext("2d")!;
  const image = ctx.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = ((x + 0.5) / n) * 2 - 1;
      const v = ((y + 0.5) / n) * 2 - 1;
      const d = Math.hypot(u, v);
      image.data.set([127.5 + u * 127, 127.5 + v * 127, 255, 255 * gsap.utils.clamp(0, 1, (1 - d) * 8)], (y * n + x) * 4);
    }
  ctx.putImageData(image, 0, 0);
  return sprite;
}

/**
 * The contact scene as a steamed-up window at night: the packs stand behind it, drops run
 * down it, and the pointer wipes it clear. One long glide of a finger clears all of it. Without WebGL 2 the packs are simply shown.
 * With `still` it is one quiet picture, already wiped.
 */
export function startSteam(section: HTMLElement, still = false) {
  const canvas = section.querySelector<HTMLCanvasElement>(".steam")!;
  const line = section.querySelector<HTMLElement>(".line-up")!;
  const images = [...line.querySelectorAll<HTMLImageElement>("img")];
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
  if (!gl) return () => {};

  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.error(gl.getProgramInfoLog(program));
    return () => {};
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const place = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(place);
  gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [uSize, uTime, uWide] = [uniform("uSize"), uniform("uTime"), uniform("uWide")];

  const [uLight, uTint] = [uniform("uLight"), uniform("uTint")];
  gl.uniform3fv(uTint, Array.from({ length: LIGHTS }, (_, n) => COLOURS[n % COLOURS.length]!).flat());
  const light = new Float32Array(LIGHTS * 4);

  const layer = (name: string, unit: number, mips: boolean) => {
    const source = document.createElement("canvas");
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.uniform1i(uniform(name), unit);
    return {
      source,
      ctx: source.getContext("2d", { willReadFrequently: name === "uWiped" })!,
      upload() {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, mips);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        if (mips) gl.generateMipmap(gl.TEXTURE_2D);
      },
      free: () => gl.deleteTexture(texture),
    };
  };
  const packs = layer("uPacks", 0, true);
  const wiped = layer("uWiped", 1, false);
  const drops = layer("uDrops", 2, false);
  const sprite = dropSprite();

  let w = 1;
  let h = 1;
  let ratio = Math.min(devicePixelRatio || 1, 1.25);
  let area = { x: 0, y: 0, w: 1, h: 1 };
  let gone = false;
  let strokes: Stroke[] = [];
  let trails: Stroke[] = [];
  let beads: { x: number; y: number; r: number }[] = [];
  let runners: Drop[] = [];
  const random = gsap.utils.random;
  const size = () => (w > 900 ? 1 : 0.8);
  const bead = (x: number, y: number, r: number) => {
    beads.push({ x, y, r });
    if (beads.length > 340) beads.shift();
  };

  const measure = () => {
    const box = canvas.getBoundingClientRect();
    const changed = Math.abs(box.width - w) > 1 || Math.abs(box.height - h) > 1;
    w = Math.max(1, box.width);
    h = Math.max(1, box.height);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    packs.source.width = canvas.width;
    packs.source.height = canvas.height;
    wiped.source.width = Math.ceil(w / 4);
    wiped.source.height = Math.ceil(h / 4);
    drops.source.width = Math.round(w * Math.min(ratio, 1));
    drops.source.height = Math.round(h * Math.min(ratio, 1));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uSize, canvas.width, canvas.height);
    gl.uniform1f(uWide, w >= 1024 ? 1 : 0);
    // The packs stand exactly where the page has put them.
    packs.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    packs.ctx.clearRect(0, 0, w, h);
    for (const img of images) {
      if (!img.complete || !img.naturalWidth) continue;
      const at = img.getBoundingClientRect();
      const x = at.left - box.left;
      const y = at.top - box.top;
      const shade = packs.ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      shade.addColorStop(0, "rgb(0 4 12 / 0.75)");
      shade.addColorStop(1, "rgb(0 4 12 / 0)");
      packs.ctx.save();
      packs.ctx.translate(x + at.width / 2, y + at.height * 0.985);
      packs.ctx.scale(at.width * 0.62, at.height * 0.045);
      packs.ctx.fillStyle = shade;
      packs.ctx.fillRect(-1, -1, 2, 2);
      packs.ctx.restore();
      packs.ctx.drawImage(img, x, y, at.width, at.height);
    }
    packs.upload();
    const at = line.getBoundingClientRect();
    area = { x: at.left - box.left, y: at.top - box.top, w: at.width, h: at.height };
    if (changed) {
      strokes = [];
      trails = [];
      runners = [];
      beads = [];
      for (let i = 0; i < Math.min(230, (w * h) / 5200); i++) bead(random(0, w), random(0, h), random(1, 2) + random(0, 1) ** 4 * 7 * size());
    }
  };

  const now = () => performance.now() / 1000;
  const wipe = (x0: number, y0: number, x1: number, y1: number, width: number, life: number) => {
    strokes.push({ x0, y0, x1, y1, width, born: now(), life });
    if (strokes.length > 420) strokes.shift();
    // The hand takes the beads with it.
    const [dx, dy] = [x1 - x0, y1 - y0];
    const long = dx * dx + dy * dy || 1;
    beads = beads.filter((b) => {
      const t = gsap.utils.clamp(0, 1, ((b.x - x0) * dx + (b.y - y0) * dy) / long);
      return Math.hypot(b.x - x0 - dx * t, b.y - y0 - dy * t) > width * 0.42;
    });
  };
  const brush = () => gsap.utils.clamp(84, 190, Math.min(w, h) * 0.19);

  /** The pass a hand would make across the packs; t runs from 0 to 1. */
  const pass = (t: number) => ({
    x: area.x + area.w * (0.06 + 0.88 * t),
    y: area.y + area.h * (0.52 + 0.26 * Math.sin(t * Math.PI * 3.2 + 0.6)),
  });

  let last: { x: number; y: number } | null = null;
  let touched = -99;
  /** How far one finger has glided, and the clearing that spreads from it over the whole window. */
  let glide = 0;
  let melt: { x: number; y: number; reach: number; light: number } | null = null;
  const moveTo = (clientX: number, clientY: number, finger: boolean) => {
    const box = canvas.getBoundingClientRect();
    const at = { x: clientX - box.left, y: clientY - box.top };
    touched = now();
    // Small moves add up to one stroke.
    if (last && Math.hypot(at.x - last.x, at.y - last.y) < 7) return;
    if (last) {
      wipe(last.x, last.y, at.x, at.y, brush() * (finger ? 1.3 : 1), 11);
      if (finger) glide += Math.hypot(at.x - last.x, at.y - last.y);
      if (glide > w * 0.5) melt ??= { ...at, reach: 0, light: 1 };
    }
    last = at;
  };
  const onLeave = () => {
    last = null;
    glide = 0;
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "touch") moveTo(e.clientX, e.clientY, false);
  };
  // Fingers come as touch events: unlike pointer events they go on while the page scrolls,
  // so one glide is never cut short, whichever way it goes.
  const onTouch = (e: TouchEvent) => {
    const finger = e.touches[0];
    if (e.touches.length === 1 && finger) moveTo(finger.clientX, finger.clientY, true);
    else onLeave();
  };

  let previous = 0;
  let nextDrop = 0;
  let handStart = -1;
  let handLast = -99;
  const step = (t: number, dt: number) => {
    if (melt) {
      const { x, y } = melt;
      melt.reach = Math.min(1, melt.reach + dt / 1.1);
      // It stays clear for a while after the last touch, then mists over again.
      melt.light = gsap.utils.clamp(0, 1, melt.light + (t - touched < 7 ? dt / 0.6 : -dt / 3.5));
      const r = melt.reach * Math.hypot(w, h);
      if (melt.reach < 1) beads = beads.filter((b) => Math.hypot(b.x - x, b.y - y) > r * 0.8);
      if (!melt.light) melt = null;
    }
    // By itself, now and then, until someone takes over.
    if (handStart < 0 && t - touched > 7 && t - handLast > 9) {
      const top = canvas.getBoundingClientRect().top + area.y + area.h * 0.45;
      if (top < innerHeight && top > 0) handStart = t;
    }
    if (handStart >= 0) {
      const ease = gsap.parseEase("sine.inOut");
      const a = pass(ease(gsap.utils.clamp(0, 1, (t - dt - handStart) / 2.6)));
      const b = pass(ease(gsap.utils.clamp(0, 1, (t - handStart) / 2.6)));
      wipe(a.x, a.y, b.x, b.y, brush() * 1.15, 10);
      if (t - handStart > 2.6 || touched > handStart) {
        handStart = -1;
        handLast = t;
      }
    }
    if (t > nextDrop && runners.length < (w > 900 ? 16 : 8)) {
      nextDrop = t + random(0.25, 0.9);
      runners.push({ x: random(0, w), y: random(-20, h * 0.5), r: random(4, 9) * size(), speed: 0, rest: random(0.2, 1.2), bead: 0 });
    }
    runners = runners.filter((d) => {
      // Water sticks, then slips.
      d.rest -= dt;
      const goal = d.rest > 0 ? 6 : 90 + d.r * 26;
      if (d.rest < -random(0.5, 2.2)) d.rest = random(0.15, 0.9);
      d.speed += (goal - d.speed) * Math.min(1, dt * 4);
      const y = d.y + d.speed * dt;
      const x = d.x + Math.sin(d.y * 0.045 + d.r * 9) * d.speed * dt * 0.16;
      // One stroke grows with the drop for a stretch, instead of a new one in every frame.
      if (!d.trail || y - d.trail.y0 > 22) {
        d.trail = { x0: d.x, y0: d.y, x1: x, y1: y, width: d.r * 1.7, born: t, life: 5 };
        trails.push(d.trail);
      } else {
        d.trail.x1 = x;
        d.trail.y1 = y;
      }
      d.bead += y - d.y;
      if (d.bead > 16 + d.r * 3) {
        d.bead = random(-10, 6);
        bead(x + random(-1.5, 1.5), y - d.r * 1.6, random(0.9, 2.3) * size());
      }
      d.x = x;
      d.y = y;
      const before = beads.length;
      beads = beads.filter((b) => Math.abs(b.y - y) > d.r + b.r || Math.abs(b.x - x) > d.r + b.r);
      d.r = Math.min(12, d.r + (before - beads.length) * 0.12) - dt * 0.12;
      return y < h + 20 && d.r > 1.6;
    });
  };

  const draw = (t: number) => {
    const m = wiped.ctx;
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.globalCompositeOperation = "source-over";
    m.fillStyle = "#000";
    m.fillRect(0, 0, wiped.source.width, wiped.source.height);
    m.globalCompositeOperation = "lighten";
    m.lineCap = "round";
    m.scale(0.25, 0.25);
    const alive = (s: Stroke) => t - s.born < s.life;
    if (melt) {
      const r = Math.max(1, melt.reach * 1.3 * Math.hypot(w, h));
      const v = Math.round(255 * melt.light);
      const spread = m.createRadialGradient(melt.x, melt.y, 0, melt.x, melt.y, r);
      spread.addColorStop(0.77, `rgb(${v} ${v} ${v})`);
      spread.addColorStop(1, "#000");
      m.fillStyle = spread;
      m.fillRect(0, 0, w, h);
    }
    strokes = strokes.filter(alive);
    trails = trails.filter(alive);
    // Drawn narrower and brighter towards the middle, for a soft rim.
    for (const [part, light] of [[1, 0.45], [0.86, 0.75], [0.7, 1]] as const)
      for (const s of light === 1 ? [...strokes, ...trails] : strokes) {
        const v = Math.round(255 * light * Math.min(1, (s.life - t + s.born) / 3.5));
        m.strokeStyle = `rgb(${v} ${v} ${v})`;
        m.lineWidth = s.width * part;
        m.beginPath();
        m.moveTo(s.x0, s.y0);
        m.lineTo(s.x1 + 0.01, s.y1);
        m.stroke();
      }
    wiped.upload();

    const d = drops.ctx;
    const k = drops.source.width / w;
    d.setTransform(k, 0, 0, k, 0, 0);
    d.clearRect(0, 0, w, h);
    for (const b of beads) d.drawImage(sprite, b.x - b.r, b.y - b.r * 1.08, b.r * 2, b.r * 2.16);
    for (const r of runners) {
      const tall = r.r * (1.15 + Math.min(0.7, r.speed / 420));
      d.drawImage(sprite, r.x - r.r, r.y - tall * 1.3, r.r * 2, tall * 2);
    }
    drops.upload();

    gl.uniform1f(uTime, t % 3600);
    for (let n = 0; n < LIGHTS; n++) {
      light[n * 4] = scatter(n, 3) + 0.05 * Math.sin(t * 0.11 + n * 2.1);
      light[n * 4 + 1] = 0.08 + 0.66 * scatter(n, 8) + 0.05 * Math.cos(t * 0.09 + n * 1.3);
      light[n * 4 + 2] = 0.035 + 0.095 * scatter(n, 5);
      light[n * 4 + 3] = 0.75 + 0.25 * Math.sin(t * 0.5 + n * 1.7);
    }
    gl.uniform4fv(uLight, light);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // Judged on settled frames, like the liquid: first a lower resolution, then it stays still.
  let frames = 0;
  let spent = 0;
  const tick = (_: number, delta: number) => {
    const box = canvas.getBoundingClientRect();
    const seen = box.top < innerHeight && box.bottom > 0;
    // Under a full window of glass the liquid behind need not be drawn.
    document.documentElement.classList.toggle("covered", box.top < -innerHeight * 0.45);
    if (!seen || document.hidden || document.querySelector("dialog[open]")) return;
    const t = now();
    const dt = Math.min(0.05, t - previous);
    previous = t;
    step(t, dt);
    draw(t);
    if (delta > 250) return;
    spent += delta;
    if (++frames < 90) return;
    const average = spent / frames;
    frames = spent = 0;
    if (average < 30) return;
    if (ratio > 0.6) {
      ratio = 0.6;
      measure();
    } else gsap.ticker.remove(tick);
  };
  const picture = () => {
    const life = 1e9;
    strokes = [];
    for (let i = 0; i < 40; i++) {
      const [a, b] = [pass(i / 40), pass((i + 1) / 40)];
      wipe(a.x, a.y, b.x, b.y, brush() * 1.3, life);
    }
    draw(now());
  };

  const refresh = () => {
    if (gone) return;
    measure();
    if (still) picture();
  };
  refresh();
  section.dataset.steam = "on";
  for (const img of images) {
    img.loading = "eager";
    void img.decode().then(refresh, () => {});
  }
  const observer = new ResizeObserver(refresh);
  observer.observe(section);
  const lost = (e: Event) => {
    e.preventDefault();
    stop();
  };
  canvas.addEventListener("webglcontextlost", lost);
  if (!still) {
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerdown", onMove);
    section.addEventListener("pointerleave", onLeave);
    for (const name of ["touchstart", "touchmove"] as const) section.addEventListener(name, onTouch, { passive: true });
    for (const name of ["touchend", "touchcancel"] as const) section.addEventListener(name, onLeave);
    gsap.ticker.add(tick);
  }

  function stop() {
    if (gone) return;
    gone = true;
    gsap.ticker.remove(tick);
    observer.disconnect();
    canvas.removeEventListener("webglcontextlost", lost);
    section.removeEventListener("pointermove", onMove);
    section.removeEventListener("pointerdown", onMove);
    section.removeEventListener("pointerleave", onLeave);
    for (const name of ["touchstart", "touchmove"] as const) section.removeEventListener(name, onTouch);
    for (const name of ["touchend", "touchcancel"] as const) section.removeEventListener(name, onLeave);
    document.documentElement.classList.remove("covered");
    delete section.dataset.steam;
    for (const l of [packs, wiped, drops]) l.free();
    gl!.deleteBuffer(buffer);
    gl!.deleteProgram(program);
  }
  return stop;
}
