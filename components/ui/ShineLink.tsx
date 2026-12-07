"use client";

import { useEffect, useRef, type ReactNode } from "react";

const SPIN = 1200;

/**
 * Botão com anel de luz girando no hover/foco (talita-nolesco: ShineLink + useShineSpin).
 * Ao sair, o gradiente volta à posição inicial na mesma velocidade (sem "pulo").
 * data-magnetic: o botão é puxado levemente pelo cursor (dany-brandao), ligado no MotionOrchestrator.
 */
function useShineSpin() {
  const ref = useRef<HTMLSpanElement>(null);
  const spin = useRef<Animation | null>(null);
  const settle = useRef<Animation | null>(null);

  const start = () => {
    const el = ref.current;
    if (!el || spin.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    settle.current?.cancel();
    settle.current = null;
    spin.current = el.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], {
      duration: SPIN,
      easing: "linear",
      iterations: Infinity,
    });
  };
  const stop = () => {
    const el = ref.current;
    const s = spin.current;
    if (!el || !s) return;
    const t = typeof s.currentTime === "number" ? s.currentTime : 0;
    const angle = ((t % SPIN) / SPIN) * 360;
    s.cancel();
    spin.current = null;
    const back = el.animate([{ transform: `rotate(${angle}deg)` }, { transform: "rotate(0deg)" }], {
      duration: Math.max((angle / 360) * SPIN, 16),
      easing: "linear",
      fill: "forwards",
    });
    settle.current = back;
    back.finished.then(() => { if (settle.current === back) { back.cancel(); settle.current = null; } }, () => {});
  };
  useEffect(() => () => { spin.current?.cancel(); settle.current?.cancel(); }, []);
  return { ref, handlers: { onMouseEnter: start, onMouseLeave: stop, onFocus: start, onBlur: stop } };
}

type Props = {
  href: string;
  children: ReactNode;
  variant?: "whats" | "gold" | "glass";
  size?: "md" | "lg";
  icon?: ReactNode;
  target?: string;
  track?: string;
  local?: string;
  label?: string;
  ariaLabel?: string;
  block?: boolean;
};

export default function ShineLink({ href, children, variant = "whats", size = "md", icon, target, track, local, label, ariaLabel, block }: Props) {
  const { ref, handlers } = useShineSpin();
  return (
    <a
      href={href}
      target={target}
      rel={target === "_blank" ? "noopener" : undefined}
      className={`shine shine--${variant} shine--${size}${block ? " shine--block" : ""}`}
      data-track={track}
      data-local={local}
      data-label={label}
      data-magnetic
      aria-label={ariaLabel}
      {...handlers}
    >
      <span aria-hidden="true" className="shine__ring" ref={ref} />
      <span className="shine__content">
        {icon}
        <span>{children}</span>
      </span>
    </a>
  );
}
