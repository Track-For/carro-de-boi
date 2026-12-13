"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { XpMotion } from "./xp-shader";

type Options = {
  /** Shader surface of the photo that travels and spins (.xp-travel). */
  travel?: RefObject<XpMotion[]>;
  /** Shader surfaces of the finale cards (.xp-card), one per card. */
  cards?: RefObject<XpMotion[]>;
  /** Called with the active panel of the pinned list (.xp-panels). */
  onPanel?: (index: number) => void;
};

/**
 * Scroll scenes of the XP experience. Every scene is optional: it only runs
 * when its markup is on the page. Reduced motion keeps the static layout.
 */
export default function useXpMotion(root: RefObject<HTMLElement | null>, { travel, cards, onPanel }: Options = {}) {
  useEffect(() => {
    const scope = root.current;
    if (!scope) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add({ motion: "(prefers-reduced-motion: no-preference)", mobile: "(max-width: 760px)" }, context => {
      if (!context.conditions?.motion) return;
      const mobile = Boolean(context.conditions.mobile);
      const q = gsap.utils.selector(scope);
      const cleanups: Array<() => void> = [];
      scope.classList.add("xp-motion");

      // 1. Hero copy enters in a cascade.
      q("[data-xp-stagger]").forEach(group => {
        gsap.from(group.children, { y: 35, autoAlpha: 0, stagger: .12, duration: 1, ease: "power3.out", delay: .1 });
      });

      // 2. Gallery shell grows from a rounded card to full screen; columns run only while visible.
      q(".xp-gallery").forEach(gallery => {
        const shell = gallery.querySelector(".xp-gallery-shell");
        gsap.fromTo(shell, { scale: mobile ? .86 : .58, y: 50, borderRadius: 24 }, {
          scale: 1, y: 0, borderRadius: 0, ease: "none",
          scrollTrigger: { trigger: gallery, start: "top bottom", end: "top top", scrub: .55, invalidateOnRefresh: true },
        });
        const observer = new IntersectionObserver(([entry]) => gallery.classList.toggle("is-visible", entry.isIntersecting));
        observer.observe(gallery);
        cleanups.push(() => observer.disconnect());
      });

      // 3. A photo leaves its slot, turns a full circle and lands under the title, with a light sweep.
      q(".xp-travel").forEach(section => {
        const slot = section.querySelector<HTMLElement>(".xp-travel-slot");
        const photo = section.querySelector<HTMLElement>(".xp-travel-photo");
        const target = section.querySelector<HTMLElement>("[data-xp-travel-target]");
        if (!slot || !photo || !target) return;
        const surface = travel?.current?.[0];
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: section, start: "top 78%", end: "top top", scrub: .45, invalidateOnRefresh: true },
        });
        timeline.fromTo(photo, { x: 0, y: 0, rotation: 0, transformPerspective: 1100 }, {
          x: () => mobile ? -slot.offsetLeft * .35 : target.getBoundingClientRect().left - slot.getBoundingClientRect().left,
          y: () => mobile ? 24 : target.getBoundingClientRect().bottom + 42 - slot.getBoundingClientRect().top,
          rotation: -360, duration: 1, ease: "power2.inOut",
        }, 0);
        if (surface) timeline.fromTo(surface, { progress: 0 }, { progress: 1, duration: 1, ease: "none", onUpdate: () => surface.render?.() }, 0);
        cleanups.push(() => { if (surface) { surface.progress = 0; surface.render?.(); } });
      });

      // 4. Pinned list: each step grows the next photo out of the bottom-right corner.
      const panelsSection = q(".xp-panels")[0];
      if (panelsSection) {
        const panels = q(".xp-panel");
        const steps = panels.length;
        const step = 1.2;
        const steps0 = gsap.timeline({
          defaults: { ease: "none" },
          onUpdate() {
            const time = this.time();
            const index = Math.min(steps - 1, Math.max(0, Math.floor((time - .6 + step - .3) / step)));
            onPanel?.(index);
            panels.forEach((panel, i) => { panel.inert = i !== index; });
          },
          scrollTrigger: {
            id: "xp-panels", trigger: panelsSection, start: "top top",
            end: () => "+=" + window.innerHeight * (steps - 1) * (mobile ? 1 : 1.05),
            pin: true, scrub: .65, invalidateOnRefresh: true,
          },
        });
        steps0.addLabel("panel-0", 0).to({}, { duration: .6 });
        panels.slice(1).forEach((panel, i) => {
          const at = .6 + i * step;
          steps0.fromTo(panel, { scale: .03, xPercent: 60, yPercent: 65 }, { scale: 1, xPercent: 0, yPercent: 0, duration: .9, transformOrigin: "bottom right" }, at);
          steps0.addLabel("panel-" + (i + 1), at + .9);
        });
        steps0.to({}, { duration: .65 });
        cleanups.push(() => panels.forEach(panel => { panel.inert = false; }));
      }

      // 5. Finale: colour pours down, the key phrase is highlighted, cards fly in turning in 3D.
      const finale = q(".xp-finale")[0];
      if (finale) {
        const stage = finale.querySelector<HTMLElement>(".xp-finale-stage");
        const deck = q(".xp-card");
        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: finale, pin: stage, start: "top top", end: () => "+=" + window.innerHeight * (mobile ? 4.5 : 3.6), scrub: .65, invalidateOnRefresh: true },
        });
        gsap.set(deck, {
          y: () => window.innerHeight * 1.2,
          rotation: i => [-35, 28, -30][i % 3], rotationY: i => [100, -110, 100][i % 3], rotationX: i => [20, -14, 18][i % 3],
          transformPerspective: 1200,
        });
        timeline.fromTo(".xp-fill", { yPercent: -100 }, { yPercent: 0, duration: 1.6 }, 0)
          .fromTo(".xp-statement mark", { "--xp-highlight": "0%" }, { "--xp-highlight": "100%", duration: .55 }, 1.25)
          .to({}, { duration: .4 })
          .to(".xp-statement-content", { filter: "blur(12px)", opacity: .24, scale: .94, duration: .8 }, 2);
        deck.forEach((card, i) => {
          const at = 2.15 + i * (mobile ? .9 : .4);
          const surface = cards?.current?.[i];
          timeline.to(card, {
            y: mobile ? i * 14 : (i === 1 ? -22 : 15), x: mobile ? (i - 1) * 8 : 0,
            rotation: mobile ? (i - 1) * 3 : [-4, 0, 4][i % 3], rotationY: 0, rotationX: 0, duration: 1.4, ease: "power3.out",
          }, at);
          // On a phone the deck stacks: the card underneath steps back so each one can be read.
          if (mobile && i > 0) timeline.to(deck[i - 1], { scale: .9, y: (i - 1) * 14 - 40, autoAlpha: .55, duration: .9, ease: "power2.out" }, at + .35);
          if (surface) timeline.fromTo(surface, { progress: 0 }, { progress: 1, duration: 1.4, ease: "none", onUpdate: () => surface.render?.() }, at);
        });
        timeline.to({}, { duration: .6 });
        cleanups.push(() => cards?.current?.forEach(surface => { surface.progress = 0; surface.render?.(); }));
      }

      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh);
      window.addEventListener("load", refresh);
      return () => {
        window.removeEventListener("load", refresh);
        cleanups.forEach(clean => clean());
        scope.classList.remove("xp-motion");
      };
    });

    return () => mm.revert();
  }, [root, travel, cards, onPanel]);
}

/** Scrolls to one step of the pinned list (XP solution buttons). */
export function jumpToPanel(index: number) {
  const trigger = ScrollTrigger.getById("xp-panels");
  const timeline = trigger?.animation as gsap.core.Timeline | undefined;
  if (trigger && timeline) {
    const progress = (timeline.labels["panel-" + index] + .08) / timeline.duration();
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * progress, behavior: "smooth" });
  } else {
    document.getElementById("painel-" + index)?.scrollIntoView({ behavior: "auto", block: "center" });
  }
}
