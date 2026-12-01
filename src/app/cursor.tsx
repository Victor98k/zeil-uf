"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/*
 * A custom cursor: an orange dot (the fruit on the label's tree) that trails the pointer slightly.
 *   default            small dot
 *   links and buttons  grows into a soft ring
 *   the draggable can  becomes a larger dot that says "Drag"
 *   text fields        hides, so the normal text cursor shows
 *   pressing           presses in a little
 * Only on devices with a precise pointer that hover (mouse, trackpad) and without reduced motion;
 * everyone else keeps the normal cursor.
 */

const INTERACTIVE = "a, button, label, [role='button'], select";
const TEXT = "input:not([type='radio']):not([type='checkbox']), textarea";
const DRAG = ".can-gl[data-draggable]";

type Mode = "default" | "link" | "drag" | "text";
const SCALE: Record<Mode, number> = { default: 0.19, link: 0.62, drag: 1, text: 0 };

export function Cursor() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();

      mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const dot = el.querySelector<HTMLElement>(".cursor-dot")!;
        const text = el.querySelector<HTMLElement>(".cursor-text")!;
        document.documentElement.classList.add("has-cursor");

        gsap.set(el, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
        gsap.set(dot, { scale: SCALE.default });

        // The slight delay: each axis eases towards the pointer instead of jumping to it
        const toX = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
        const toY = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });

        let mode: Mode = "default";
        let pressed = false;
        let shown = false;

        const apply = () => {
          gsap.to(dot, {
            scale: SCALE[mode] * (pressed ? 0.82 : 1),
            duration: 0.45,
            ease: "power3.out",
            overwrite: "auto",
          });
          dot.dataset.mode = mode;
          gsap.to(text, { autoAlpha: mode === "drag" ? 1 : 0, duration: 0.25, overwrite: "auto" });
        };

        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          if (!shown) {
            // First move: place it under the pointer, then fade in
            gsap.set(el, { x: e.clientX, y: e.clientY });
            gsap.to(el, { autoAlpha: 1, duration: 0.3 });
            shown = true;
          }
          toX(e.clientX);
          toY(e.clientY);
        };
        const onOver = (e: PointerEvent) => {
          const t = e.target as Element | null;
          const next: Mode = t?.closest(TEXT)
            ? "text"
            : t?.closest(DRAG)
              ? "drag"
              : t?.closest(INTERACTIVE)
                ? "link"
                : "default";
          if (next !== mode) {
            mode = next;
            apply();
          }
        };
        const onDown = () => {
          pressed = true;
          apply();
        };
        const onUp = () => {
          pressed = false;
          apply();
        };
        const onLeave = () => {
          gsap.to(el, { autoAlpha: 0, duration: 0.3 });
          shown = false;
        };

        window.addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("pointerover", onOver);
        window.addEventListener("pointerdown", onDown);
        window.addEventListener("pointerup", onUp);
        document.documentElement.addEventListener("pointerleave", onLeave);

        return () => {
          document.documentElement.classList.remove("has-cursor");
          window.removeEventListener("pointermove", onMove);
          document.removeEventListener("pointerover", onOver);
          window.removeEventListener("pointerdown", onDown);
          window.removeEventListener("pointerup", onUp);
          document.documentElement.removeEventListener("pointerleave", onLeave);
        };
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="cursor" aria-hidden>
      <div className="cursor-dot" />
      <span className="cursor-text">Dra</span>
    </div>
  );
}
