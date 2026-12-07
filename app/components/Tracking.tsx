"use client";

import { useEffect } from "react";

type DL = Record<string, unknown>;
declare global {
  interface Window {
    dataLayer: DL[];
  }
}

export function track(event: string, params: DL = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

/**
 * Escuta cliques em qualquer elemento com data-track="nome_do_evento"
 * e envia ao dataLayer com data-local (seção da página) e data-label.
 * Eventos: whatsapp_click, phone_click, directions_click, instagram_click,
 * menu_click, generate_lead (formulário de festa), scroll de seções.
 */
export default function Tracking() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-track]");
      if (!el) return;
      track(el.dataset.track!, {
        click_location: el.dataset.local ?? "",
        click_label: el.dataset.label ?? el.textContent?.trim().slice(0, 60) ?? "",
        link_url: (el as HTMLAnchorElement).href ?? "",
      });
    };
    document.addEventListener("click", onClick);

    // Seções vistas (ajuda a ler até onde o visitante chega)
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          const id = (en.target as HTMLElement).id;
          if (en.isIntersecting && id && !seen.has(id)) {
            seen.add(id);
            track("section_view", { section: id });
          }
        });
      },
      { threshold: 0.4 },
    );
    document.querySelectorAll("section[id]").forEach((s) => io.observe(s));

    return () => {
      document.removeEventListener("click", onClick);
      io.disconnect();
    };
  }, []);

  return null;
}
