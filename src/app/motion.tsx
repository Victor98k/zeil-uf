"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { canControls } from "./can";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/*
 * All page motion lives here, kept to one idea per section:
 *   hero      – a load sequence, then the can turns and lifts as you scroll away
 *   the can   – heading reveal, facts step in, the can turns a full circle with scroll
 *   inside    – heading reveal, the 0 g figure rises, nutrition rows step in
 *   om oss    – heading reveal, text fades up, the picture opens and drifts with scroll
 *   order     – heading reveal, pack rows step in, the summary card rises
 * Elements are found by data attributes inside this component's scope.
 * Under prefers-reduced-motion nothing moves and everything is shown at once.
 */

const EASE = "power3.out";
/** Plays once when the element's top reaches 82% down the screen */
const onEnter = (trigger: Element) => ({ trigger, start: "top 82%", once: true });

export function Motion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (ctx) => {
          const { reduce } = ctx.conditions as { reduce: boolean };
          const q = gsap.utils.selector(scope);

          if (reduce) {
            gsap.set(q("[data-hide]"), { autoAlpha: 1 });
            return;
          }

          /* ---------- Hero: load sequence ---------- */
          const intro = gsap.timeline({ defaults: { ease: EASE } });
          intro
            .from(q("[data-hero-scene]"), { autoAlpha: 0, scale: 1.08, duration: 1.8, ease: "power2.out" }, 0)
            .from(q(".site-header"), { y: -24, autoAlpha: 0, duration: 0.8 }, 0.2)
            .fromTo(
              q("[data-hero-line]"),
              { yPercent: 110, autoAlpha: 1 },
              { yPercent: 0, autoAlpha: 1, duration: 1.1, stagger: 0.09, ease: "power4.out" },
              0.3,
            )
            .fromTo(
              q("[data-hero-fade]"),
              { y: 24, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.12 },
              0.75,
            )
            .fromTo(q("[data-hero-glow]"), { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 1.6 }, 0.4)
            .fromTo(
              q("[data-hero-can]"),
              { y: 180, rotation: 5, autoAlpha: 0 },
              { y: 0, rotation: 0, autoAlpha: 1, duration: 1.5, ease: "expo.out" },
              0.45,
            );

          /* ---------- Hero: the can floats gently while idle ---------- */
          gsap.to(q("[data-hero-float]"), {
            y: -14,
            rotation: 1.2,
            duration: 3.4,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });

          /* ---------- Hero: scroll away (scrubbed) ---------- */
          const hero = q("#top")[0];
          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
            })
            // Transform-only: lift, ease back and tilt a little further (no 3D turning, which lagged)
            .to(q(".hero-can"), { y: -140, scale: 0.92, rotation: -5, transformOrigin: "30% 35%" }, 0)
            .to(q("[data-hero-copy]"), { y: -70, autoAlpha: 0 }, 0)
            .to(q("[data-hero-scene]"), { yPercent: 12 }, 0);

          /* ---------- Section headings: lines rise out of a mask ---------- */
          q("[data-split]").forEach((el) => {
            SplitText.create(el, {
              type: "lines",
              mask: "lines",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.lines, {
                  yPercent: 110,
                  duration: 1,
                  stagger: 0.08,
                  ease: "power4.out",
                  scrollTrigger: onEnter(el),
                }),
            });
          });

          /* ---------- Simple entrances ---------- */
          q("[data-fade]").forEach((el) => {
            gsap.from(el, { y: 20, autoAlpha: 0, duration: 0.9, delay: 0.15, ease: EASE, scrollTrigger: onEnter(el) });
          });
          q("[data-rise]").forEach((el) => {
            gsap.from(el, { y: 56, autoAlpha: 0, duration: 1.1, delay: 0.1, ease: EASE, scrollTrigger: onEnter(el) });
          });
          q("[data-stagger]").forEach((el) => {
            gsap.from(el.children, {
              x: -16,
              autoAlpha: 0,
              duration: 0.7,
              stagger: 0.07,
              ease: EASE,
              scrollTrigger: onEnter(el),
            });
          });
          q("[data-line]").forEach((el) => {
            gsap.from(el, { scaleX: 0, duration: 1.4, ease: "power2.inOut", scrollTrigger: onEnter(el) });
          });

          /* ---------- The can: rises in, then turns a full circle as the section scrolls past ---------- */
          const stage = q("[data-can-stage]")[0];
          if (stage) {
            gsap.from(stage, { y: 80, autoAlpha: 0, duration: 1.3, ease: "expo.out", scrollTrigger: onEnter(stage) });
            // Drive the WebGL can's turn from a plain object; the canvas redraws only when it changes
            const canEl = stage.querySelector(".can-gl");
            const spin = { turn: -90 };
            gsap.fromTo(
              spin,
              { turn: -90 },
              {
                turn: 270,
                onUpdate: () => {
                  if (canEl) canControls.get(canEl)?.setTurn(spin.turn);
                },
                ease: "none",
                scrollTrigger: { trigger: q("#can")[0], start: "top bottom", end: "bottom top", scrub: 0.8 },
              },
            );
          }

          /* ---------- Om oss: the picture opens up on enter, then drifts with scroll ---------- */
          q("[data-clip]").forEach((frame) => {
            gsap.fromTo(
              frame,
              { clipPath: "inset(14% 10% 14% 10% round 28px)", autoAlpha: 0 },
              {
                clipPath: "inset(0% 0% 0% 0% round 28px)",
                autoAlpha: 1,
                duration: 1.4,
                ease: "expo.out",
                scrollTrigger: onEnter(frame),
              },
            );
            const inner = frame.querySelector("[data-parallax]");
            if (inner)
              gsap.fromTo(
                inner,
                { yPercent: -6 },
                {
                  yPercent: 6,
                  ease: "none",
                  scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: 0.6 },
                },
              );
          });

          // Fonts can shift line positions after first paint
          document.fonts?.ready.then(() => ScrollTrigger.refresh());
        },
      );
    },
    { scope },
  );

  return <div ref={scope}>{children}</div>;
}
