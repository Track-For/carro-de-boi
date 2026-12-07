"use client";

import { useEffect } from "react";

/**
 * Fundo interativo por seção (porte do xinxa/use-background-effects.ts).
 * Cada elemento com [data-bg="vagalumes" | "bolhas"] ganha um <canvas> decorativo:
 * - partículas com mola amortecida que fogem do ponteiro e voltam (overshoot natural)
 * - brilho que segue o mouse, faíscas no rastro
 * - no toque/clique: onda + estouro de faíscas + carimbo "Bora pescar!" (fora de botões/links)
 * Um único loop para todas as camadas, só roda com a seção visível, nunca captura o clique.
 */

type P = { x: number; y: number; r: number; speed: number; phase: number; dx: number; dy: number; vx: number; vy: number };
type Ripple = { x: number; y: number; born: number; rot: number; stamp: boolean };
type Spark = { x: number; y: number; vx: number; vy: number; born: number; life: number; size: number };

const STAMPS = ["Bora pescar!", "Ô de casa!", "Fisgou!"];

export default function RocaBackground() {
  useEffect(() => {
    // liga depois do carregamento, quando o navegador fica livre (não pesa no TBT)
    let dispose: void | (() => void);
    let cancelled = false;
    const setup = (): void | (() => void) => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
      const surfaces = Array.from(document.querySelectorAll<HTMLElement>("[data-bg]"));
      const layers = surfaces.flatMap((surface) => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) return [];
        canvas.className = "roca-bg";
        canvas.setAttribute("aria-hidden", "true");
        surface.classList.add("has-roca-bg");
        surface.prepend(canvas);
        const theme = surface.dataset.bg === "bolhas" ? "bolhas" : "vagalumes";
        return [{
          surface, canvas, ctx, theme,
          color: theme === "vagalumes" ? "255,214,140" : "20,50,92",
          accent: theme === "vagalumes" ? "240,180,90" : "148,86,15",
          width: 0, height: 0, visible: false,
          pointer: null as { x: number; y: number } | null,
          follower: null as { x: number; y: number } | null,
          lastTrail: 0, parts: [] as P[], ripples: [] as Ripple[], sparks: [] as Spark[],
        }];
      });
      let frame = 0;
      let previous = 0;
  
      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const layer = layers.find((l) => l.surface === entry.target);
          if (!layer) continue;
          layer.width = layer.surface.clientWidth;
          layer.height = layer.surface.clientHeight;
          const ratio = Math.min(devicePixelRatio || 1, 1.5);
          layer.canvas.width = Math.round(layer.width * ratio);
          layer.canvas.height = Math.round(layer.height * ratio);
          layer.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
          const count = Math.min(46, Math.max(14, Math.round((layer.width * layer.height) / 30000)));
          layer.parts = Array.from({ length: count }, () => ({
            x: Math.random() * layer.width, y: Math.random() * layer.height,
            r: 2 + Math.random() * 7, speed: 6 + Math.random() * 12,
            phase: Math.random() * Math.PI * 2, dx: 0, dy: 0, vx: 0, vy: 0,
          }));
        }
      });
  
      function draw(now: number) {
        frame = 0;
        if (document.hidden || reduced.matches) return;
        const step = Math.min((now - previous) / 1000 || 0, 0.04);
        previous = now;
        for (const layer of layers) {
          if (!layer.visible || !layer.width) continue;
          const { ctx, width, height, color, accent, pointer, theme } = layer;
          ctx.clearRect(0, 0, width, height);
  
          if (pointer && !layer.follower) layer.follower = { ...pointer };
          if (layer.follower) {
            if (pointer) {
              const ease = 1 - Math.exp(-step * 9);
              layer.follower.x += (pointer.x - layer.follower.x) * ease;
              layer.follower.y += (pointer.y - layer.follower.y) * ease;
            } else layer.follower = null;
          }
          if (layer.follower) {
            const { x, y } = layer.follower;
            const glow = ctx.createRadialGradient(x, y, 0, x, y, 240);
            glow.addColorStop(0, `rgba(${accent},${theme === "vagalumes" ? 0.16 : 0.08})`);
            glow.addColorStop(1, `rgba(${accent},0)`);
            ctx.fillStyle = glow;
            ctx.fillRect(x - 240, y - 240, 480, 480);
          }
  
          for (const p of layer.parts) {
            p.y -= p.speed * step * (theme === "bolhas" ? 0.9 : 0.3);
            if (p.y < -30) p.y = height + 30;
            const sway = Math.sin(now * 0.0004 + p.phase) * (theme === "vagalumes" ? 22 : 10);
            let pushX = 0;
            let pushY = 0;
            if (pointer) {
              const x = p.x + sway - pointer.x;
              const y = p.y - pointer.y;
              const d = Math.hypot(x, y);
              const f = Math.max(0, 1 - d / 170) * 65;
              pushX = (x / (d || 1)) * f;
              pushY = (y / (d || 1)) * f;
            }
            // mola amortecida: passa um pouco do ponto e assenta
            p.vx += ((pushX - p.dx) * 38 - p.vx * 8) * step;
            p.vy += ((pushY - p.dy) * 38 - p.vy * 8) * step;
            p.dx += p.vx * step;
            p.dy += p.vy * step;
            for (const r of layer.ripples) {
              const age = Math.min(1, (now - r.born) / 1100);
              const d = Math.hypot(p.x - r.x, p.y - r.y);
              const wave = 12 + (1 - (1 - age) ** 3) * 190;
              const impulse = Math.max(0, 1 - Math.abs(d - wave) / 55) * (1 - age) * step * 190;
              p.vx += ((p.x - r.x) / (d || 1)) * impulse * 10;
              p.vy += ((p.y - r.y) / (d || 1)) * impulse * 10;
            }
            const x = p.x + sway + p.dx;
            const y = p.y + p.dy;
            if (theme === "vagalumes") {
              const tw = 0.25 + (Math.sin(now * 0.002 + p.phase) + 1) * 0.3;
              const g = ctx.createRadialGradient(x, y, 0, x, y, p.r * 2.4);
              g.addColorStop(0, `rgba(${color},${tw})`);
              g.addColorStop(1, `rgba(${color},0)`);
              ctx.fillStyle = g;
              ctx.fillRect(x - p.r * 2.4, y - p.r * 2.4, p.r * 4.8, p.r * 4.8);
            } else {
              ctx.strokeStyle = `rgba(${color},${pointer ? 0.22 : 0.14})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.arc(x, y, p.r, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = `rgba(${color},.22)`;
              ctx.beginPath();
              ctx.arc(x - p.r * 0.3, y - p.r * 0.3, 1, 0, Math.PI * 2);
              ctx.fill();
            }
          }
  
          layer.ripples = layer.ripples.filter((r) => now - r.born < (r.stamp ? 2200 : 1100));
          for (const r of layer.ripples) {
            const el = now - r.born;
            const k = Math.min(1, el / 1100);
            const radius = 12 + (1 - (1 - k) ** 3) * 190;
            ctx.strokeStyle = `rgba(${accent},${(1 - k) ** 2 * 0.55})`;
            ctx.lineWidth = 1 + (1 - k) * 2;
            ctx.beginPath();
            ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(r.x, r.y, radius * 0.78, 0, Math.PI * 2);
            ctx.stroke();
            if (r.stamp) {
              const enter = Math.min(1, el / 220);
              const op = Math.min(1, el / 100) * Math.max(0, 1 - Math.max(0, el - 900) / 1300);
              const sc = 0.75 + 0.25 * (1 - (1 - enter) ** 3);
              ctx.save();
              ctx.translate(r.x, r.y);
              ctx.rotate((r.rot - Math.PI / 2) * 0.16);
              ctx.scale(sc, sc);
              ctx.strokeStyle = `rgba(${accent},${op * 0.5})`;
              ctx.fillStyle = `rgba(${accent},${op * 0.6})`;
              ctx.lineWidth = 1.5;
              ctx.setLineDash([3, 4]);
              ctx.beginPath();
              ctx.arc(0, 0, 50, 0, Math.PI * 2);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.beginPath();
              ctx.arc(0, 0, 45, 0, Math.PI * 2);
              ctx.stroke();
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.font = "800 8px system-ui, sans-serif";
              ctx.fillText("CARRO DE BOI", 0, -20);
              ctx.font = "italic 700 15px Georgia, serif";
              ctx.fillText(STAMPS[Math.floor(r.rot * 10) % STAMPS.length], 0, 3);
              ctx.font = "13px system-ui";
              ctx.fillText("🐟", 0, 24);
              ctx.restore();
            }
          }
  
          layer.sparks = layer.sparks.filter((s) => now - s.born < s.life);
          for (const s of layer.sparks) {
            const age = (now - s.born) / s.life;
            s.x += s.vx * step;
            s.y += s.vy * step;
            s.vx *= Math.exp(-step * 1.8);
            s.vy += -14 * step;
            ctx.fillStyle = `rgba(${accent},${(1 - age) ** 1.5 * 0.65})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * (1 - age * 0.6), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (layers.some((l) => l.visible)) frame = requestAnimationFrame(draw);
      }
  
      function start() {
        if (!frame && !reduced.matches && !document.hidden) {
          previous = performance.now();
          frame = requestAnimationFrame(draw);
        }
      }
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          const layer = layers.find((l) => l.surface === e.target);
          if (layer) layer.visible = e.isIntersecting;
        }
        start();
      });
  
      const interact = (event: PointerEvent) => {
        if (reduced.matches || !(event.target instanceof Element)) return;
        const surface = event.target.closest(".has-roca-bg");
        for (const layer of layers) {
          layer.pointer = null;
          if (surface !== layer.surface) continue;
          const rect = layer.canvas.getBoundingClientRect();
          const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
          const now = performance.now();
          if (event.type === "pointerdown") {
            const stamp = !event.target.closest("button, a, input, select, textarea, summary, [role='button']");
            layer.ripples.push({ ...point, born: now, rot: Math.random() * Math.PI, stamp });
            layer.ripples = layer.ripples.slice(-5);
            const count = event.pointerType === "touch" ? 12 : 18;
            for (let i = 0; i < count; i++) {
              const a = (i / count) * Math.PI * 2 + Math.random() * 0.2;
              const sp = 45 + Math.random() * 150;
              layer.sparks.push({ ...point, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 35, born: now, life: 650 + Math.random() * 650, size: 2 + Math.random() * 5 });
            }
          } else if (event.pointerType === "mouse" && now - layer.lastTrail > 28) {
            const d = layer.follower ? Math.hypot(point.x - layer.follower.x, point.y - layer.follower.y) : 0;
            if (d > 8) {
              layer.lastTrail = now;
              layer.sparks.push({ x: point.x + (Math.random() - 0.5) * 20, y: point.y + (Math.random() - 0.5) * 20, vx: (Math.random() - 0.5) * 22, vy: -15 - Math.random() * 25, born: now, life: 500 + Math.random() * 400, size: 1.5 + Math.random() * 3 });
            }
          }
          layer.sparks = layer.sparks.slice(-100);
          if (event.pointerType === "mouse") layer.pointer = point;
        }
      };
      const clear = () => layers.forEach((l) => { l.pointer = null; l.follower = null; });
      const onVis = () => { cancelAnimationFrame(frame); frame = 0; start(); };
  
      layers.forEach((l) => { ro.observe(l.surface); io.observe(l.surface); });
      document.addEventListener("pointermove", interact, { passive: true });
      document.addEventListener("pointerdown", interact, { passive: true });
      window.addEventListener("scroll", clear, { passive: true });
      document.addEventListener("visibilitychange", onVis);
  
      return () => {
        cancelAnimationFrame(frame);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("pointermove", interact);
        document.removeEventListener("pointerdown", interact);
        window.removeEventListener("scroll", clear);
        document.removeEventListener("visibilitychange", onVis);
        layers.forEach(({ surface, canvas }) => { canvas.remove(); surface.classList.remove("has-roca-bg"); });
      };
    };
    const run = () => { if (!cancelled) dispose = setup(); };
    const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(run, { timeout: 2000 }) : setTimeout(run, 500));
    if (document.readyState === "complete") idle();
    else addEventListener("load", idle, { once: true });
    return () => { cancelled = true; removeEventListener("load", idle); dispose?.(); };
  }, []);

  return null;
}
