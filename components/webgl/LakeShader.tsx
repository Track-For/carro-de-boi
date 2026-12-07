"use client";

import { useEffect, useRef } from "react";

/**
 * Lago ao entardecer em WebGL puro (sem three.js, ~3 KB).
 * - Água com fbm + domain warping e linhas de cáustica (base: textureFragmentShader do dany-brandao)
 * - Reflexo dourado do sol, brilho que segue o ponteiro
 * - Ondas que se abrem no toque/clique e ao mover o mouse (ideia das ripples do xinxa, aqui no shader)
 * - Sem ponteiro, um "dedo invisível" passeia sozinho (auto-pointer do dany-brandao)
 * - Pausa fora da tela/aba oculta, resolução reduzida e 1 quadro estático com movimento reduzido
 */

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform float uScroll;
uniform vec4 uRipples[8];

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 q = vec2(vUv.x * aspect, vUv.y);

  vec2 disp = vec2(0.0);
  float ring = 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 r = uRipples[i];
    if (r.w <= 0.0) continue;
    vec2 d = q - r.xy;
    float dist = length(d);
    float radius = r.z * 0.32;
    float w = exp(-pow((dist - radius) * 16.0, 2.0)) * r.w * exp(-r.z * 1.25);
    disp += normalize(d + 1e-4) * w * 0.035;
    ring += w;
  }

  vec2 pm = vec2((uPointer.x * 0.5 + 0.5) * aspect, uPointer.y * 0.5 + 0.5);
  float pd = length(q - pm);
  disp += (q - pm) * exp(-pd * 7.0) * 0.05;

  vec2 w = q + disp;
  float t = uTime * 0.05;
  vec2 flow = vec2(fbm(w * 2.0 + vec2(t, -t * 0.7)), fbm(w * 2.0 + vec2(-t * 0.8, t) + 5.2));
  float n = fbm(w * vec2(1.4, 3.6) + flow * 1.5 + vec2(0.0, t * 1.6));

  vec3 deep = vec3(0.031, 0.082, 0.157);
  vec3 mid = vec3(0.071, 0.184, 0.329);
  vec3 col = mix(deep, mid, smoothstep(0.05, 1.0, vUv.y * 0.75 + n * 0.55));

  vec3 gold = vec3(0.94, 0.69, 0.33);
  float caustic = pow(1.0 - abs(sin(n * 17.0)), 14.0);
  float streak = exp(-pow((q.x - 0.74 * aspect) * 2.6, 2.0)) * smoothstep(0.0, 0.95, vUv.y);
  col += gold * caustic * (0.05 + streak * 0.55);
  col += gold * streak * 0.09;
  col += vec3(0.98, 0.84, 0.6) * ring * 0.28;
  col += gold * exp(-pd * 4.5) * 0.08;

  float vig = smoothstep(1.25, 0.35, length(vUv - vec2(0.5, 0.55)));
  col *= mix(0.72, 1.0, vig);
  col *= 1.0 - uScroll * 0.45;
  col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.018;
  gl_FragColor = vec4(col, 1.0);
}`;

type Ripple = { x: number; y: number; born: number; strength: number };

export default function LakeShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // liga depois do carregamento, quando o navegador fica livre (não pesa no TBT)
    let dispose: void | (() => void);
    let cancelled = false;
    const setup = (): void | (() => void) => {
    const canvas = canvasRef.current;
      const host = canvas?.parentElement as HTMLElement;
      if (!canvas || !host) return;
      const el: HTMLElement = host;
      const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
      if (!gl) return;
  
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);
  
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(prog, "aPos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  
      const u = {
        res: gl.getUniformLocation(prog, "uRes"),
        time: gl.getUniformLocation(prog, "uTime"),
        pointer: gl.getUniformLocation(prog, "uPointer"),
        scroll: gl.getUniformLocation(prog, "uScroll"),
        ripples: gl.getUniformLocation(prog, "uRipples"),
      };
  
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const compact = window.innerWidth < 820;
      const scale = (compact ? 0.5 : 0.7) * Math.min(window.devicePixelRatio || 1, 1.5);
  
      let width = 1;
      let height = 1;
      const resize = () => {
        width = host.clientWidth;
        height = host.clientHeight;
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);
  
      const ripples: Ripple[] = [];
      const pointer = { x: 0.4, y: -0.2 };
      const target = { x: 0.4, y: -0.2 };
      let pointerInside = false;
      let lastRipple = 0;
      let autoFrom = { x: 0.4, y: -0.2 };
      let autoTo = { x: -0.3, y: 0.1 };
      let autoStart = performance.now();
      let autoDur = 3600;
      const start = performance.now();
      const now = () => (performance.now() - start) / 1000;
  
      const addRipple = (clientX: number, clientY: number, strength: number) => {
        const rect = host.getBoundingClientRect();
        const ux = (clientX - rect.left) / rect.width;
        const uy = 1 - (clientY - rect.top) / rect.height;
        ripples.push({ x: ux * (rect.width / rect.height), y: uy, born: now(), strength });
        if (ripples.length > 8) ripples.shift();
      };
  
      const onMove = (e: PointerEvent) => {
        const rect = host.getBoundingClientRect();
        target.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        target.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        pointerInside = true;
        const t = performance.now();
        if (e.pointerType === "mouse" && t - lastRipple > 160) {
          lastRipple = t;
          addRipple(e.clientX, e.clientY, 0.45);
        }
      };
      const onDown = (e: PointerEvent) => addRipple(e.clientX, e.clientY, 1.3);
      const onLeave = () => {
        pointerInside = false;
        autoFrom = { ...pointer };
        autoStart = performance.now();
      };
      host.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("pointerdown", onDown, { passive: true });
      host.addEventListener("pointerleave", onLeave);
  
      let visible = true;
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) loop();
      });
      io.observe(host);
  
      const rippleData = new Float32Array(32);
      let raf = 0;
      let prev = performance.now();
      let nextAuto = 1.2;
  
      function draw() {
        const t = now();
        const p = performance.now();
        const dt = Math.min((p - prev) / 1000, 0.05);
        prev = p;
  
        if (!pointerInside) {
          const k = Math.min(1, (p - autoStart) / autoDur);
          const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          target.x = autoFrom.x + (autoTo.x - autoFrom.x) * e;
          target.y = autoFrom.y + (autoTo.y - autoFrom.y) * e;
          if (k >= 1) {
            autoFrom = { ...autoTo };
            autoTo = { x: Math.random() * 1.6 - 0.8, y: Math.random() * 1.2 - 0.7 };
            autoStart = p;
            autoDur = 2600 + Math.random() * 1800;
          }
          if (t > nextAuto) {
            nextAuto = t + 2.4 + Math.random() * 2;
            const rect = el.getBoundingClientRect();
            addRipple(rect.left + rect.width * (0.15 + Math.random() * 0.7), rect.top + rect.height * (0.35 + Math.random() * 0.55), 0.7);
          }
        }
        const s = 1 - Math.exp(-dt * 6);
        pointer.x += (target.x - pointer.x) * s;
        pointer.y += (target.y - pointer.y) * s;
  
        rippleData.fill(0);
        ripples.forEach((r, i) => {
          rippleData[i * 4] = r.x;
          rippleData[i * 4 + 1] = r.y;
          rippleData[i * 4 + 2] = t - r.born;
          rippleData[i * 4 + 3] = t - r.born < 3.5 ? r.strength : 0;
        });
  
        const rect = el.getBoundingClientRect();
        const scrolled = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
  
        gl!.uniform2f(u.res, canvas!.width, canvas!.height);
        gl!.uniform1f(u.time, t);
        gl!.uniform2f(u.pointer, pointer.x, pointer.y);
        gl!.uniform1f(u.scroll, scrolled);
        gl!.uniform4fv(u.ripples, rippleData);
        gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
      }
  
      function loop() {
        cancelAnimationFrame(raf);
        if (reduced) {
          draw();
          return;
        }
        const tick = () => {
          if (!visible || document.hidden) return;
          draw();
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }
      const onVis = () => !document.hidden && loop();
      document.addEventListener("visibilitychange", onVis);
      loop();
      canvas.dataset.ready = "true";
  
      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerdown", onDown);
        host.removeEventListener("pointerleave", onLeave);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
    };
    const run = () => { if (!cancelled) dispose = setup(); };
    const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(run, { timeout: 2000 }) : setTimeout(run, 500));
    if (document.readyState === "complete") idle();
    else addEventListener("load", idle, { once: true });
    return () => { cancelled = true; removeEventListener("load", idle); dispose?.(); };
  }, []);

  return <canvas ref={canvasRef} className="lake-canvas" aria-hidden="true" />;
}
