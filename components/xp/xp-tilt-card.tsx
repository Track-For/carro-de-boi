"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Card that floats and follows the pointer (XP hero card), done with CSS 3D
 * instead of three.js: same rotation math, a light sheen and a warm rim.
 * The pointer is read on the whole section so the text never blocks it.
 */
export default function XpTiltCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = card.current;
    const area = element?.closest("section") ?? element?.parentElement;
    if (!element || !area) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const target = { x: 0, y: 0 };
    const current = { rx: 7, ry: -16, rz: -4, x: 0, y: 0 };
    let visible = false;
    let frame = 0;
    let last = performance.now();
    let elapsed = 0;

    const reset = () => { target.x = 0; target.y = 0; };
    const move = (event: Event) => {
      const e = event as PointerEvent;
      if (e.pointerType === "touch" || reduced.matches) { reset(); return; }
      const rect = element.getBoundingClientRect();
      const span = Math.max(rect.width, rect.height) * .9;
      target.x = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / span));
      target.y = Math.max(-1, Math.min(1, ((rect.top + rect.height / 2) - e.clientY) / span));
    };
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, .05);
      last = now;
      elapsed += dt;
      const t = elapsed;
      const k = 1 - Math.exp(-5 * dt);
      const deg = 180 / Math.PI;
      current.rx += ((.12 + Math.sin(t * .45) * .05 - target.y * .38) * deg - current.rx) * k;
      current.ry += ((-.28 + Math.sin(t * .3) * .12 + target.x * .65) * deg - current.ry) * k;
      current.rz += ((-.06 + Math.sin(t * .35) * .025 - target.x * .07) * deg - current.rz) * k;
      current.x += (target.x * 14 - current.x) * k;
      current.y += ((Math.sin(t * .65) * 9 - target.y * 10) - current.y) * k;
      element.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0) rotateX(${current.rx.toFixed(2)}deg) rotateY(${current.ry.toFixed(2)}deg) rotateZ(${current.rz.toFixed(2)}deg)`;
      element.style.setProperty("--xp-sheen", `${(50 + current.ry * 1.6 + Math.sin(t * .3) * 30).toFixed(1)}%`);
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { if (!frame && visible && !reduced.matches) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); }, { rootMargin: "120px" });
    observer.observe(element);
    area.addEventListener("pointermove", move, { passive: true });
    area.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
    };
  }, []);

  return <div className="xp-tilt-stage" aria-hidden="true"><div ref={card} className={`xp-tilt ${className}`}>{children}<span className="xp-tilt-sheen" /></div></div>;
}
