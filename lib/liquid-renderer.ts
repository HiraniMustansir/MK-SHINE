import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { liquid, MAX_RIPPLES, settleRipples, toneLab, type Tone } from "@/lib/liquid";
import { BAND, watchScenes } from "@/lib/scenes";

const MAX_COLOURS = 6;

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform vec2 uSize;
  uniform float uTime;
  uniform float uStir;
  uniform float uPage; // Scroll position, in screens.
  uniform float uBand;
  uniform vec3 uPointer; // x, y in pixels, and how much it has moved lately.
  uniform vec3 uColour[${MAX_COLOURS}];
  uniform float uEdge[${MAX_COLOURS}];
  uniform float uHero;
  uniform vec3 uRippleColour[${MAX_RIPPLES}];
  uniform vec3 uRipple[${MAX_RIPPLES}]; // x, y, progress

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  vec2 slope(vec2 i) {
    float a = hash(i) * 6.2831853;
    return vec2(cos(a), sin(a));
  }
  // Gradient noise, about 0 to 1. It has no visible grid, so the colours meet in curves.
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float n = mix(
      mix(dot(slope(i), f), dot(slope(i + vec2(1, 0)), f - vec2(1, 0)), u.x),
      mix(dot(slope(i + vec2(0, 1)), f - vec2(0, 1)), dot(slope(i + vec2(1, 1)), f - vec2(1, 1)), u.x), u.y);
    return 0.5 + n * 0.8;
  }
  // Same as blendLab() in lib/liquid.ts.
  vec3 blend(vec3 a, vec3 b, float t) {
    vec3 c = mix(a, b, t);
    vec2 d = b.yz - a.yz;
    float gap = length(d);
    if (gap < 0.001) return c;
    vec2 side = vec2(-d.y, d.x) / gap;
    if (side.x < 0.0) side = -side;
    float lost = 0.5 * (length(a.yz) + length(b.yz) - length(a.yz + b.yz));
    c.yz += side * lost * 2.4 * t * (1.0 - t);
    return c;
  }
  vec3 toRgb(vec3 c) {
    float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
    float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
    float s = c.x - 0.0894841775 * c.y - 1.291485548 * c.z;
    l = l * l * l; m = m * m * m; s = s * s * s;
    vec3 rgb = clamp(vec3(
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s), 0.0, 1.0);
    return mix(rgb * 12.92, 1.055 * pow(rgb, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, rgb));
  }

  // The surface of the liquid: long folds, pushed about by slower ones.
  float surface(vec2 p) {
    float t = uTime * 0.045;
    vec2 q = vec2(noise(p * 0.8 + vec2(t, -t * 0.7)), noise(p * 0.8 + vec2(-t * 0.8, t) + 7.3)) - 0.5;
    float n = noise(p * vec2(0.75, 1.05) + q * 2.9 + vec2(t * 0.5, t * 0.3));
    return sin(n * 15.0 + q.x * 5.0);
  }

  void main() {
    vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
    vec2 p = px / min(uSize.x, uSize.y);

    // A slow current: noise pushed around by noise.
    vec2 drift = vec2(uTime * 0.05, uTime * -0.035);
    vec2 bend = vec2(noise(p * 1.6 + drift), noise(p * 1.6 - drift + 7.3)) - 0.5;
    float flow = noise(p * 1.9 + bend * 2.2 + drift) - 0.5;

    vec3 c = uColour[0];
    float gloss = 0.0;

    if (uHero > 0.5) {
      float reach = length(uSize) / min(uSize.x, uSize.y);
      for (int i = 0; i < ${MAX_RIPPLES}; i++) {
        float t = uRipple[i].z;
        if (t <= 0.0) continue;
        float d = distance(p, uRipple[i].xy / min(uSize.x, uSize.y)) + flow * 0.35 * t;
        float soft = 0.55;
        float front = t * (reach + soft + 0.2);
        c = blend(c, uRippleColour[i], 1.0 - smoothstep(front - soft, front, d));
        float ring = (d - front + soft * 0.5) / 0.09;
        gloss += exp(-ring * ring) * sin(ring * 3.0) * 0.035 * (1.0 - t);
      }
    }

    // Each scene's colour dissolves into the next across a wide, drifting band.
    float y = px.y + (flow * 0.75 + bend.x * 0.35) * uBand * (1.0 + uStir * 0.35);
    for (int i = 1; i < ${MAX_COLOURS}; i++) {
      c = blend(c, uColour[i], smoothstep(uEdge[i] - uBand, uEdge[i] + uBand, y));
    }

    c.x += flow * 0.03 + gloss;
    float away = smoothstep(0.0, 1.0, uPage);
    // One lamp, in the middle for the first scene, then to one side or the other as the page goes on.
    vec2 lamp = away * vec2(0.24 * sin(uPage * 0.8 + 0.6), -0.14);
    // Light from the upper left on the folds. They mostly darken, so words stay readable.
    vec2 s = p * 0.92 + vec2(0.0, uPage * 0.42);
    vec2 reach = p - uPointer.xy / min(uSize.x, uSize.y);
    float near = exp(-dot(reach, reach) * 9.0) * uPointer.z;
    s += reach * near * 0.5;
    float e = 0.012;
    float h = surface(s);
    vec2 tilt = vec2(surface(s + vec2(e, 0.0)) - h, surface(s + vec2(0.0, e)) - h) / e;
    vec3 normal = normalize(vec3(-tilt * 0.16, 1.0));
    float lit = dot(normal, normalize(vec3(-0.5, -0.62, 0.6)));
    float shine = pow(max(dot(normal, normalize(vec3(-0.32, -0.45, 0.84))), 0.0), 26.0);
    vec3 lamp0 = c;
    c *= mix(0.5, 1.1, smoothstep(-0.25, 0.95, lit));
    // The first scene: a pool of light behind the pack, over calmer folds.
    vec2 middle = px - uSize * vec2(0.5, 0.47);
    float pool = exp(-dot(middle, middle)
      / pow(min(uSize.x * 0.9, uSize.y) * 0.4, 2.0)) * (1.0 - away);
    c = mix(c, vec3(lamp0.x + 0.235, lamp0.yz * 0.92), pool * 0.85);
    c.x += shine * (0.042 + 0.042 * near) * (1.0 - pool);
    float edge = length((px / uSize - 0.5 - lamp) * 2.0) / 1.4142;
    c *= mix(1.08, 0.2, smoothstep(0.0, 1.0, edge));
    // Film grain; it also keeps bands out of the long gradients.
    gl_FragColor = vec4(toRgb(c) + (hash(px + fract(uTime)) - 0.5) / 48.0, 1.0);
  }
`;

/** Starts the shared liquid. Returns its frame function and clean-up; throws without WebGL. */
export function createLiquid(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false });
  const labs = Object.fromEntries(
    Object.entries(toneLab).map(([tone, lab]) => [tone, new Vector3(...lab)]),
  ) as Record<Tone, Vector3>;
  const uniforms = {
    uSize: { value: new Vector2(1, 1) },
    uTime: { value: 0 },
    uStir: { value: 0 },
    uPage: { value: 0 },
    uPointer: { value: new Vector3(-9999, -9999, 0) },
    uBand: { value: 200 },
    uColour: { value: Array.from({ length: MAX_COLOURS }, () => new Vector3()) },
    uEdge: { value: new Array<number>(MAX_COLOURS).fill(1e6) },
    uHero: { value: 0 },
    uRippleColour: { value: Array.from({ length: MAX_RIPPLES }, () => new Vector3()) },
    uRipple: { value: Array.from({ length: MAX_RIPPLES }, () => new Vector3()) },
  };
  const geometry = new PlaneGeometry(2, 2);
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  const scene = new Scene().add(mesh);
  const camera = new OrthographicCamera();

  // The liquid is soft by nature, so one buffer pixel per CSS pixel is plenty.
  let ratio = 1;
  let height = 1;
  let dirty = true;
  const scenes = watchScenes(() => (dirty = true));
  const resize = () => {
    height = canvas.clientHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(canvas.clientWidth, height, false);
    uniforms.uSize.value.set(canvas.width, canvas.height);
    dirty = true;
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const pointer = { x: -9999, y: -9999, push: 0 };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.push = 1;
    if (uniforms.uPointer.value.x < -999) uniforms.uPointer.value.set(e.clientX * ratio, e.clientY * ratio, 0);
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  let lastY = -1;
  let odd = false;
  let rendered = false;

  return {
    setRatio(next: number) {
      ratio = next;
      resize();
    },
    /** Draws if anything can be seen. */
    frame(time: number) {
      const scrollY = window.scrollY;
      // Solid sections cover the canvas after the last liquid scene.
      if (rendered && scenes.end < scrollY) return;

      const moved = scrollY - lastY;
      if (lastY >= 0) liquid.turbulence = Math.min(1, liquid.turbulence + Math.abs(moved) / 1500);
      liquid.turbulence *= 0.96;
      settleRipples();
      const flooding = liquid.flood.from !== liquid.flood.to;
      if (flooding) liquid.turbulence = Math.max(liquid.turbulence, 0.6);
      const busy = dirty || moved !== 0 || flooding || liquid.ripples.length > 0 || pointer.push > 0.02;
      odd = !odd;
      if (!busy && odd) return; // A resting liquid needs only half the frames.
      lastY = scrollY;
      dirty = false;

      // The liquid follows the pointer like something thick, and settles again.
      const at = uniforms.uPointer.value;
      at.x += (pointer.x * ratio - at.x) * 0.07;
      at.y += (pointer.y * ratio - at.y) * 0.07;
      at.z += (pointer.push - at.z) * 0.06;
      pointer.push *= 0.985;

      const band = innerHeight * BAND;
      const list = scenes.layers();
      let first = list.findLastIndex((s) => s.top + band * 1.6 < scrollY);
      if (first < 0) first = 0;
      const { uColour, uEdge, uRipple, uRippleColour } = uniforms;
      let tail = labs.navy;
      for (let i = 0; i < MAX_COLOURS; i++) {
        const s = list[first + i];
        if (s) {
          const isHero = first + i === 0;
          tail = labs[isHero ? liquid.heroBase : s.tone];
        }
        uColour.value[i]!.copy(tail);
        uEdge.value[i] = s && i > 0 ? (s.top - scrollY) * ratio : 1e6;
      }
      uniforms.uHero.value = first === 0 ? 1 : 0;
      for (let i = 0; i < MAX_RIPPLES; i++) {
        const r = liquid.ripples[i];
        uRipple.value[i]!.set((r?.x ?? 0) * ratio, (r ? r.y - scrollY : 0) * ratio, r?.progress ?? 0);
        if (r) uRippleColour.value[i]!.copy(labs[r.tone]);
      }
      uniforms.uBand.value = band * ratio;
      uniforms.uStir.value = liquid.turbulence;
      uniforms.uPage.value = scrollY / innerHeight;
      uniforms.uTime.value = time % 3600;
      renderer.render(scene, camera);
      rendered = true;
    },
    stop() {
      window.removeEventListener("pointermove", onPointer);
      observer.disconnect();
      scenes.stop();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
