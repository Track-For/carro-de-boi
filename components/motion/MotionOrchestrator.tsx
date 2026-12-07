"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, SplitText, motionTokens } from "@/lib/gsap";

/**
 * Orquestrador de movimento: todos os efeitos são ligados por atributos data-*,
 * então a página continua HTML estático, legível e navegável sem JS.
 *
 * Origem de cada efeito (projetos de referência em ~/Documents/Projetos):
 * - talita-nolesco  : intro do hero (cortina + palavras em máscara), data-reveal, marca-texto,
 *                     clip de imagem, manifesto SplitText, linha SVG, barra de progresso, cartões empilhados
 * - dany-brandao    : Lenis só no desktop, títulos com clip, zoom que cobre a tela, reel horizontal com
 *                     cortina "tecido", luz que segue o cursor, tilt 3D, botões magnéticos, âncoras via Lenis
 * - xinxa           : cartões que sobem no scrub, foto inclinada com parallax, bordas onduladas (--edge-shift)
 */
export default function MotionOrchestrator({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const scope = root.current;
      if (!scope) return;
      scope.dataset.motionReady = "true";

      // Vidro líquido com refração: backdrop-filter com filtro SVG só funciona no Chromium
      const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands ?? [];
      if (brands.some((b) => b.brand === "Chromium")) document.documentElement.classList.add("has-liquid");

      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pointerFine = matchMedia("(pointer: fine)").matches;
      const desktop = innerWidth >= 1024;
      const media = gsap.matchMedia();
      const cleanups: Array<() => void> = [];

      // ---------- Lenis (dany-brandao): só desktop com mouse, sem movimento reduzido ----------
      let lenis: Lenis | null = null;
      let ticker: ((t: number) => void) | null = null;
      if (!reduced && pointerFine && desktop) {
        lenis = new Lenis({ duration: 1.05, smoothWheel: true });
        lenis.on("scroll", ScrollTrigger.update);
        ticker = (t: number) => lenis?.raf(t * 1000);
        gsap.ticker.add(ticker);
        gsap.ticker.lagSmoothing(0);
      }

      // ---------- Cabeçalho: vidro ao rolar ----------
      const header = scope.querySelector<HTMLElement>("[data-site-header]");
      if (header) {
        ScrollTrigger.create({
          start: 60,
          end: "max",
          onToggle: (self) => header.classList.toggle("is-scrolled", self.isActive),
        });
      }

      // ---------- Barra de progresso = linha de pesca com boia (talita: quickSetter) ----------
      const fill = scope.querySelector<HTMLElement>("[data-progress-fill]");
      const bobber = scope.querySelector<HTMLElement>("[data-progress-bobber]");
      if (fill) {
        gsap.set(fill, { scaleX: 0, transformOrigin: "left center" });
        const setFill = gsap.quickSetter(fill, "scaleX");
        const setBob = bobber ? gsap.quickSetter(bobber, "x", "px") : null;
        const render = (p: number) => {
          setFill(p);
          setBob?.(p * (innerWidth - 22));
        };
        ScrollTrigger.create({
          start: 0,
          end: () => ScrollTrigger.maxScroll(window),
          invalidateOnRefresh: true,
          refreshPriority: -100,
          onUpdate: (s) => render(s.progress),
          onRefresh: (s) => render(s.progress),
        });
      }

      media.add("(prefers-reduced-motion: no-preference)", () => {
        // ---------- Intro do hero (talita) ----------
        const intro = gsap.timeline({ defaults: { ease: motionTokens.ease } });
        const heroPhoto = scope.querySelector<HTMLElement>("[data-hero-photo]");
        const curtain = heroPhoto?.querySelector<HTMLElement>("[data-image-curtain]");
        const heroImg = heroPhoto?.querySelector<HTMLElement>("img");
        if (curtain) intro.fromTo(curtain, { yPercent: 0 }, { yPercent: 101, duration: 1.25, ease: motionTokens.easeInOut }, 0);
        if (heroImg) intro.fromTo(heroImg, { scale: 1.14 }, { scale: 1.04, duration: 1.4, ease: motionTokens.easeInOut }, 0);
        intro.fromTo("[data-hero-word]", { yPercent: 115 }, { yPercent: 0, duration: 0.95, stagger: 0.045 }, 0.15);
        intro.fromTo("[data-hero-meta]", { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08 }, "-=0.55");

      });

      // O resto liga quando o navegador fica livre: não pesa no carregamento (TBT) do celular
      const enhance = () => media.add("(prefers-reduced-motion: no-preference)", () => {
        const heroPhoto = scope.querySelector<HTMLElement>("[data-hero-photo]");
        // parallax do hero ao sair (talita + xinxa: foto inclina)
        const hero =scope.querySelector<HTMLElement>("[data-hero]");
        if (hero) {
          gsap.to("[data-hero-copy]", { yPercent: -8, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
          if (heroPhoto) gsap.to(heroPhoto, { yPercent: 6, rotation: desktop ? 2.5 : 0, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.8 } });
        }

        // ---------- Títulos com clip (dany) ----------
        gsap.utils.toArray<HTMLElement>("[data-title-reveal]", scope).forEach((title) => {
          gsap.fromTo(title, { yPercent: 24, clipPath: "inset(0 0 100% 0)", opacity: 0 }, { yPercent: 0, clipPath: "inset(0 0 0% 0)", opacity: 1, duration: 1.05, ease: "power4.out", scrollTrigger: { trigger: title, start: "top 88%", once: true } });
        });

        // ---------- Blocos em lote (dany: ScrollTrigger.batch) ----------
        ScrollTrigger.batch(scope.querySelectorAll("[data-reveal]"), {
          start: "top 90%",
          once: true,
          onEnter: (els) => gsap.from(els, { y: 28, autoAlpha: 0, stagger: 0.08, duration: 0.75, ease: "power3.out", clearProps: "transform" }),
        });

        // ---------- Marca-texto (talita) ----------
        gsap.utils.toArray<HTMLElement>("[data-highlighted-text]", scope).forEach((hl) => {
          const wash = hl.querySelector<HTMLElement>("[data-highlighted-text-wash]");
          if (!wash) return;
          gsap.fromTo(wash, { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, duration: 0.8, delay: Number(hl.dataset.highlightDelay ?? 0.15), ease: "power3.out", scrollTrigger: { trigger: hl, start: "top 85%", once: true } });
        });

        // ---------- Imagens com clip (talita/dany) ----------
        gsap.utils.toArray<HTMLElement>("[data-image-reveal]", scope).forEach((img) => {
          const dir = img.dataset.imageReveal;
          const from = dir === "band" ? "inset(0 50% 0 50%)" : dir === "from-right" ? "inset(0 0 0 100%)" : "inset(100% 0 0 0)";
          gsap.fromTo(img, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.25, ease: motionTokens.easeInOut, scrollTrigger: { trigger: img, start: "top 84%", once: true } });
        });

        // ---------- Parallax dentro da moldura (talita/dany) ----------
        gsap.utils.toArray<HTMLElement>("[data-parallax]", scope).forEach((frame) => {
          const img = frame.querySelector("img");
          if (!img) return;
          gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } });
        });

        // ---------- Cartões que sobem no scrub (xinxa food-card) ----------
        gsap.utils.toArray<HTMLElement>("[data-rise]", scope).forEach((card, i) => {
          gsap.fromTo(card, { y: desktop ? 70 + (i % 4) * 22 : 24 }, { y: 0, ease: "none", scrollTrigger: { trigger: card, start: "top 96%", end: "top 55%", scrub: 0.6 } });
        });

        // ---------- Manifesto: palavras acendem no scroll (talita SplitText) ----------
        const manifesto = scope.querySelector<HTMLElement>("[data-manifesto]");
        if (manifesto) {
          // divide as palavras só quando a seção se aproxima (não pesa no carregamento)
          let split: SplitText | null = null;
          let tween: gsap.core.Tween | null = null;
          ScrollTrigger.create({
            trigger: manifesto, start: "top bottom+=400", once: true,
            onEnter: () => {
              split = SplitText.create(manifesto, { type: "words", wordsClass: "manifesto-word", aria: "none" });
              tween = gsap.fromTo(split.words, { opacity: 0.14, y: 14 }, { opacity: 1, y: 0, stagger: 0.04, ease: "none", scrollTrigger: { trigger: manifesto, start: "top 80%", end: "bottom 45%", scrub: 0.6 } });
            },
          });
          cleanups.push(() => { tween?.scrollTrigger?.kill(); tween?.kill(); split?.revert(); });
        }

        // ---------- Linha de pesca que se desenha (talita thread) ----------
        const thread = scope.querySelector<SVGPathElement>("[data-thread-path]");
        if (thread) {
          const len = thread.getTotalLength();
          gsap.set(thread, { strokeDasharray: len, strokeDashoffset: len });
          gsap.to(thread, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: thread.closest("section") ?? thread, start: "top 75%", end: "center 55%", scrub: 0.8 } });
          gsap.fromTo("[data-thread-point]", { scale: 0, transformOrigin: "center" }, { scale: 1, stagger: 0.25, ease: "back.out(2)", scrollTrigger: { trigger: thread.closest("section") ?? thread, start: "top 65%", end: "center 55%", scrub: 0.6 } });
        }

        // ---------- Números que contam ----------
        gsap.utils.toArray<HTMLElement>("[data-count]", scope).forEach((el) => {
          const end = Number(el.dataset.count);
          const obj = { v: 0 };
          gsap.to(obj, { v: end, duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%", once: true }, onUpdate: () => { el.textContent = String(Math.round(obj.v)); } });
        });

        // ---------- Zoom que cobre a tela (dany zoom-section) ----------
        const zoom = scope.querySelector<HTMLElement>("[data-zoom-section]");
        const zoomMedia = zoom?.querySelector<HTMLElement>("[data-zoom-media]");
        if (zoom && zoomMedia) {
          const cover = () => Math.max(innerWidth / zoomMedia.offsetWidth, innerHeight / zoomMedia.offsetHeight) * 1.035;
          const tl = gsap.timeline({ scrollTrigger: { trigger: zoom, start: "top top", end: "bottom bottom", scrub: desktop ? 1 : true, invalidateOnRefresh: true } });
          tl.fromTo(zoomMedia, { xPercent: -50, yPercent: -50, clipPath: "inset(6% 8% round 28px)", scale: 0.94 }, { xPercent: -50, yPercent: -50, clipPath: "inset(0% 0% round 0px)", scale: cover, duration: 1, ease: "none" }, 0)
            .to("[data-zoom-left]", { xPercent: -60, autoAlpha: 0, duration: 0.5, ease: "none" }, 0.05)
            .to("[data-zoom-right]", { xPercent: 60, autoAlpha: 0, duration: 0.5, ease: "none" }, 0.05)
            .fromTo("[data-zoom-copy]", { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: "power3.out" }, 0.68);
          const zImg = zoomMedia.querySelector("img");
          if (zImg) tl.fromTo(zImg, { scale: 1.16 }, { scale: 1.01, duration: 1, ease: "none" }, 0);
        }

        // ---------- Desktop: reel horizontal com cortina "tecido" (dany details + talita reel) ----------
        media.add("(min-width: 1024px)", () => {
          const pin = scope.querySelector<HTMLElement>("[data-reel]");
          const track = pin?.querySelector<HTMLElement>("[data-reel-track]");
          if (!pin || !track) return;
          pin.dataset.enhanced = "true";
          const distance = () => Math.max(0, track.scrollWidth - innerWidth);
          const curtains = gsap.utils.toArray<HTMLElement>("[data-reel-curtain]", pin);
          gsap.set(curtains, { clipPath: "inset(0% 0% 100% 0%)" });
          const tl = gsap.timeline({
            scrollTrigger: { trigger: pin, start: "top top", end: () => `+=${Math.max(innerWidth * 1.6, distance() * 1.1)}`, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true },
          });
          tl.to(track, { x: () => -distance(), duration: 1, ease: "none" }, 0);
          const progress = pin.querySelector("[data-reel-progress]");
          if (progress) tl.fromTo(progress, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "none" }, 0);
          curtains.forEach((c, i) => {
            const at = i * 0.1;
            const fabric = c.querySelector<HTMLElement>("[data-fabric]");
            const img = c.querySelector<HTMLElement>("img");
            tl.to(c, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.16, ease: "power3.inOut" }, at);
            if (fabric) {
              gsap.set(fabric, { scaleY: 0, transformOrigin: "top center" });
              tl.to(fabric, { scaleY: 1, duration: 0.12, ease: "power3.inOut" }, at).to(fabric, { yPercent: 102, duration: 0.16, ease: "power4.inOut" }, at + 0.12);
            }
            if (img) tl.fromTo(img, { scale: 1.08, yPercent: 4 }, { scale: 1, yPercent: 0, duration: 0.24, ease: "power3.out" }, at + 0.06);
          });
          return () => { delete pin.dataset.enhanced; };
        });

        // ---------- Celular: cartões empilhados que encolhem (talita service panels) ----------
        media.add("(max-width: 1023px)", () => {
          const cards = gsap.utils.toArray<HTMLElement>("[data-stack]", scope);
          cards.slice(0, -1).forEach((card, i) => {
            gsap.to(card, { scale: 0.93, opacity: 0.55, transformOrigin: "center top", ease: "none", scrollTrigger: { trigger: cards[i + 1], start: "top 80%", end: "top 20%", scrub: 0.6 } });
          });
          gsap.utils.toArray<HTMLElement>("[data-reel-curtain]", scope).forEach((c) => {
            gsap.fromTo(c, { clipPath: "inset(0% 0% 100% 0%)", y: 22 }, { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 84%", once: true } });
          });
        });

        // ---------- Bordas onduladas que balançam com o scroll (xinxa --edge-shift) ----------
        const edges = gsap.utils.toArray<HTMLElement>("[data-edge]", scope);
        const shiftEdges = () => edges.forEach((s) => s.style.setProperty("--edge-shift", `${gsap.utils.clamp(-14, 14, s.getBoundingClientRect().top * 0.025)}px`));
        ScrollTrigger.create({ start: 0, end: "max", onUpdate: shiftEdges });
        shiftEdges();

        // ---------- Ponteiro fino: luz, tilt 3D, magnético (dany) ----------
        if (pointerFine && desktop) {
          const light = scope.querySelector<HTMLElement>("[data-cinematic-light]");
          if (light) {
            gsap.set(light, { xPercent: -50, yPercent: -50, x: innerWidth / 2, y: innerHeight / 2 });
            const lx = gsap.quickTo(light, "x", { duration: 0.85, ease: "power3" });
            const ly = gsap.quickTo(light, "y", { duration: 0.85, ease: "power3" });
            const move = (e: PointerEvent) => { lx(e.clientX); ly(e.clientY); };
            addEventListener("pointermove", move);
            cleanups.push(() => removeEventListener("pointermove", move));
          }

          gsap.utils.toArray<HTMLElement>("[data-tilt]", scope).forEach((card) => {
            const visual = card.querySelector<HTMLElement>("img");
            gsap.set(card, { transformPerspective: 1100, transformStyle: "preserve-3d" });
            const move = (e: PointerEvent) => {
              const b = card.getBoundingClientRect();
              const x = ((e.clientX - b.left) / b.width - 0.5) * 2;
              const y = ((e.clientY - b.top) / b.height - 0.5) * 2;
              card.style.setProperty("--gx", `${(x + 1) * 50}%`);
              card.style.setProperty("--gy", `${(y + 1) * 50}%`);
              gsap.to(card, { rotationY: x * 5, rotationX: y * -5, scale: 1.015, duration: 0.55, ease: "power3.out", overwrite: "auto" });
              if (visual) gsap.to(visual, { xPercent: x * 2, yPercent: y * 1.6, scale: 1.06, duration: 0.75, ease: "power3.out", overwrite: "auto" });
            };
            const leave = () => {
              gsap.to(card, { rotationX: 0, rotationY: 0, scale: 1, duration: 0.9, ease: "power3.out", overwrite: "auto" });
              if (visual) gsap.to(visual, { xPercent: 0, yPercent: 0, scale: 1, duration: 1, ease: "power3.out", overwrite: "auto" });
            };
            card.addEventListener("pointermove", move);
            card.addEventListener("pointerleave", leave);
            cleanups.push(() => { card.removeEventListener("pointermove", move); card.removeEventListener("pointerleave", leave); });
          });

          gsap.utils.toArray<HTMLElement>("[data-magnetic]", scope).forEach((btn) => {
            const inner = btn.querySelector<HTMLElement>(".shine__content, span");
            const move = (e: PointerEvent) => {
              const r = btn.getBoundingClientRect();
              const x = ((e.clientX - r.left) / r.width - 0.5) * 14;
              const y = ((e.clientY - r.top) / r.height - 0.5) * 14;
              gsap.to(btn, { x, y, duration: 0.24, ease: "power2.out" });
              if (inner) gsap.to(inner, { x: x * 0.45, y: y * 0.45, duration: 0.24, ease: "power2.out" });
            };
            const leave = () => {
              gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: "power3.out" });
              if (inner) gsap.to(inner, { x: 0, y: 0, duration: 0.45, ease: "power3.out" });
            };
            btn.addEventListener("pointermove", move);
            btn.addEventListener("pointerleave", leave);
            cleanups.push(() => { btn.removeEventListener("pointermove", move); btn.removeEventListener("pointerleave", leave); });
          });
        }
      });

      // ---------- Âncoras via Lenis (dany) ----------
      const anchors = Array.from(scope.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
      const onAnchor = (e: Event) => {
        const hash = (e.currentTarget as HTMLAnchorElement).getAttribute("href") ?? "";
        const target = hash.length > 1 ? document.querySelector<HTMLElement>(hash) : null;
        if (!target) return;
        e.preventDefault();
        if (lenis) lenis.scrollTo(target, { offset: -72 });
        else target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      };
      anchors.forEach((a) => a.addEventListener("click", onAnchor));

      const idle = (cb: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(cb, { timeout: 1800 }) : setTimeout(cb, 400));
      let raf = 0;
      const boot = () => idle(() => { enhance(); raf = requestAnimationFrame(() => ScrollTrigger.refresh()); });
      if (document.readyState === "complete") boot();
      else addEventListener("load", boot, { once: true });
      document.fonts.ready.then(() => ScrollTrigger.refresh());

      return () => {
        cancelAnimationFrame(raf);
        removeEventListener("load", boot);
        anchors.forEach((a) => a.removeEventListener("click", onAnchor));
        cleanups.forEach((c) => c());
        media.revert();
        if (ticker) gsap.ticker.remove(ticker);
        lenis?.destroy();
        delete scope.dataset.motionReady;
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="site-shell">
      {children}
      <div className="cinematic-light" data-cinematic-light aria-hidden="true" />
      <div className="film-texture" aria-hidden="true" />
    </div>
  );
}
