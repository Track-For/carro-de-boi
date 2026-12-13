"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import XpShader, { type XpMotion, type XpTint } from "./xp-shader";
import useXpMotion, { jumpToPanel } from "./use-xp-motion";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Cenas da XP no Carro de Boi. A página é renderizada no servidor; estas peças
 * de cliente dividem um registro único das superfícies de shader.
 */
const travelMotion = { current: [{ progress: 0 }] as XpMotion[] };
const cardMotion = { current: [{ progress: 0 }, { progress: 0 }, { progress: 0 }] as XpMotion[] };
const registerOn = (list: { current: XpMotion[] }) => (index: number, render: () => void) => {
  const surface = list.current[index];
  surface.render = render;
  return () => { if (surface.render === render) surface.render = undefined; };
};
const registerTravel = registerOn(travelMotion);
const registerCard = registerOn(cardMotion);
const PANEL_EVENT = "xp-panel";
export const ipe: XpTint = { base: [0.93, 0.71, 0.26], peak: [1, 0.95, 0.85] };

/** Liga as cenas de scroll da XP para a página inteira. */
export function XpBoot() {
  const root = useRef<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);
  // Liga depois do carregamento, quando o navegador fica livre (não pesa no TBT do celular)
  useEffect(() => {
    let idleId = 0;
    const start = () => {
      const go = () => { root.current = document.querySelector<HTMLElement>(".site-shell"); setReady(true); };
      idleId = "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 1800 }) : Number(globalThis.setTimeout(go, 400));
    };
    if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
    return () => { window.removeEventListener("load", start); if ("cancelIdleCallback" in window) cancelIdleCallback(idleId); else globalThis.clearTimeout(idleId); };
  }, []);
  // Cenas fixas nascem fora da ordem da página: ordenar e medir de novo
  useEffect(() => {
    if (!ready) return;
    const raf = requestAnimationFrame(() => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
    return () => cancelAnimationFrame(raf);
  }, [ready]);
  const onPanel = useRef((index: number) => window.dispatchEvent(new CustomEvent(PANEL_EVENT, { detail: index }))).current;
  useXpMotion(ready ? root : { current: null }, { travel: travelMotion, cards: cardMotion, onPanel });
  return null;
}

export type Panel = { short: string; summary: string; category: string; title: string; text: ReactNode; img: string; alt: string; cta: ReactNode };

/** Lista fixa: cada passo do scroll faz a próxima foto crescer do canto. */
export function XpPanels({ id, head, panels }: { id: string; head: ReactNode; panels: Panel[] }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const on = (event: Event) => setActive((event as CustomEvent<number>).detail);
    window.addEventListener(PANEL_EVENT, on);
    return () => window.removeEventListener(PANEL_EVENT, on);
  }, []);
  return (
    <section className="xp-panels" id={id} style={{ "--xp-panel-count": panels.length } as React.CSSProperties}>
      <div className="xp-panels-copy">
        {head}
        <div className="xp-panel-list">
          {panels.map((panel, i) => (
            <button key={panel.short} type="button" className={active === i ? "is-active" : ""} aria-current={active === i ? "step" : undefined} onClick={() => { jumpToPanel(i); setActive(i); }}>
              <span className="xp-step">0{i + 1}</span><span>{panel.short}</span><span aria-hidden="true">↗</span><small>{panel.summary}</small>
            </button>
          ))}
        </div>
        <p className="xp-scroll-note">CONTINUE ROLANDO PARA VER CADA PROGRAMA ↓</p>
      </div>
      <div className="xp-panel-images">
        {panels.map((panel, i) => (
          <article className="xp-panel" id={"painel-" + i} key={panel.short}>
            <img src={panel.img} alt={panel.alt} loading="lazy" />
            <div className="xp-panel-overlay"><span className="xp-micro">{panel.category}</span><h3>{panel.title}</h3><p>{panel.text}</p>{panel.cta}</div>
          </article>
        ))}
      </div>
    </section>
  );
}

/** Foto que sai da coluna, dá uma volta e pousa sob o título, com a luz da XP. */
export function XpTravelPhoto({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="xp-travel-slot">
      <div className="xp-travel-photo">
        <img src={src} alt={alt} loading="lazy" />
        <XpShader motion={travelMotion} index={0} onReady={registerTravel} tint={ipe} imageSrc={src} />
      </div>
    </div>
  );
}

export type Card = { n: string; name: string; title: string; text: string; items: string[]; code: string; cta: ReactNode };

/** Final da XP: a cor desce, a frase ganha marca-texto e os cartões chegam girando. */
export function XpFinale({ id, label, statement, cards, ticket }: { id: string; label: string; statement: ReactNode; cards: Card[]; ticket: string }) {
  return (
    <div className="xp-finale" id={id}>
      <div className="xp-finale-stage">
        <section className="xp-statement" aria-label={label}><div className="xp-fill" /><div className="xp-statement-content">{statement}</div></section>
        <section className="xp-card-scene" aria-label={label + ": opções"}>
          <div className="xp-cards">
            {cards.map((card, index) => (
              <article className={`xp-card${index === cards.length - 1 ? " is-dark" : ""}`} key={card.n}>
                <XpShader motion={cardMotion} index={index} onReady={registerCard} tint={ipe} dark={index === cards.length - 1} />
                <div className="xp-card-top"><span>CARRO DE BOI / {card.n}</span><span aria-hidden="true">↗</span></div>
                <h3>{card.name}</h3><h4>{card.title}</h4><p>{card.text}</p>
                <ul>{card.items.map(item => <li key={item}>{item}</li>)}</ul>
                {card.cta}
                <div className="xp-card-ticket"><span>{ticket}</span><strong>{card.code}</strong><div className="xp-barcode" aria-hidden="true" /></div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
