import { Can } from "./can";

/** The sail from the Zeil logo */
export function SailMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 48" className={className} aria-hidden>
      <path d="M17 2 L17 46 L4 46 Z" fill="currentColor" opacity="0.75" />
      <path d="M22 0 Q34 22 38 46 L22 46 Z" fill="currentColor" />
    </svg>
  );
}

/** Close-up crops of the label illustration, shown as overlapping circles */
const details = [
  { id: "tree", position: "18% 18%" },
  { id: "boat", position: "64% 58%" },
  { id: "moon", position: "94% 52%" },
];

export function Hero() {
  return (
    <section id="top" className="hero relative isolate overflow-hidden">
      {/* Soft, out-of-focus coast from the Zeil label */}
      <div aria-hidden data-hero-scene className="hero-scene" />
      <div aria-hidden className="hero-shade" />

      <div className="wrap pointer-events-none relative z-10 grid md:min-h-svh md:grid-cols-2">
        <div
          data-hero-copy
          className="pointer-events-auto flex flex-col pt-32 pb-10 md:col-start-2 md:pt-[22svh] md:pb-12"
        >
          <h1 className="text-[clamp(2.75rem,6.2vw,6rem)] leading-[0.98] font-light tracking-[-0.01em] uppercase">
            <span className="line-mask">
              <span data-hero-line data-hide className="block">
                Zeil
              </span>
            </span>
            <span className="line-mask">
              <span
                data-hero-line
                data-hide
                className="flex items-center gap-[0.2em]"
              >
                <SailMark className="h-[0.8em] w-auto text-sail" />
                Energy
              </span>
            </span>
            <span className="line-mask">
              <span data-hero-line data-hide className="block">
                Drink
              </span>
            </span>
          </h1>

          <p
            data-hero-fade
            data-hide
            className="mt-7 max-w-[40ch] text-[15px] leading-relaxed text-sail/75"
          >
            180 mg koffein, sex B‑vitaminer och 10 kcal i varje burk på 330 ml.
            För sena kvällar, långa bilresor och tidiga morgnar.
          </p>

          {/* Bottom row: a fact on the left, the order action on the right */}
          <div
            data-hero-fade
            data-hide
            className="mt-14 flex flex-col gap-10 md:mt-auto md:flex-row md:items-end md:justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="detail-stack" aria-hidden>
                {details.map((d) => (
                  <span
                    key={d.id}
                    className="detail-dot"
                    style={{ backgroundPosition: d.position }}
                  />
                ))}
              </div>
              <div>
                <p className="text-2xl leading-tight font-medium whitespace-nowrap">
                  10 kcal
                </p>
                <p className="text-[15px] text-sail/70">per burk (330 ml)</p>
              </div>
            </div>

            <div className="max-w-70 md:text-right">
              <p className="text-[15px] leading-relaxed text-sail/80">
                Kolsyrad och gjord på äppeljuice. Fri frakt när du handlar för
                över 500 kr.
              </p>
              <div className="mt-5 flex items-center gap-2 md:justify-end">
                <a href="#order" className="btn btn-light">
                  Beställ ett 24-pack
                </a>
                <a
                  href="#order"
                  className="btn-round glass"
                  aria-label="Se förpackningar och priser"
                >
                  <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
                    <path
                      d="M4 12 L12 4 M6 4 H12 V10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* The can: big, close and running off the bottom edge */}
      {/* Layers: hero-can moves with scroll, data-hero-can plays the entrance, data-hero-float bobs while idle */}
      <div className="hero-can">
        <div aria-hidden data-hero-glow data-hide className="hero-can-glow" />
        <div data-hero-can data-hide>
          <div data-hero-float>
            <div className="hero-can-tilt">
              <Can className="can-hero" sway draggable />
            </div>
          </div>
        </div>
      </div>
      {/* Fades the bottom of the can into the page (cheaper than a mask while things move) */}
      <div aria-hidden className="hero-fade" />
    </section>
  );
}
