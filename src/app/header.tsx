"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { SailMark } from "./hero";

const links = [
  { id: "top", label: "Hem" },
  { id: "can", label: "Burken" },
  { id: "inside", label: "Innehåll" },
  { id: "about", label: "Om oss" },
  { id: "order", label: "Priser" },
];

/** Lets the page scroll again (the open mobile menu locks it) */
const unlockScroll = () => document.documentElement.style.removeProperty("overflow");

/** Fixed header: wordmark, a glass pill of section links with a sliding active marker, and the order button. */
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("top");
  const [marker, setMarker] = useState<{ x: number; w: number } | null>(null);
  const refs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstMenuLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      // The active section is the last one whose top has passed a third of the screen
      const line = window.innerHeight / 3;
      let current = "top";
      for (const { id } of links) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Mobile menu: lock page scroll, focus the first link, close on Escape or when the screen gets wide
  useEffect(() => {
    if (!menuOpen) return;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    firstMenuLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => wide.matches && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      html.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [menuOpen]);

  // Menu links: unlock scrolling first, then scroll, otherwise the jump is lost while the page is locked
  const goTo = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    unlockScroll();
    setMenuOpen(false);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
  };

  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[active];
      if (el) setMarker({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  return (
    <>
    <header className="site-header" data-hide data-scrolled={scrolled || undefined}>
      <nav className="wrap flex h-[76px] items-center justify-between gap-4" aria-label="Huvudmeny">
        <a href="#top" className="wordmark flex items-end gap-2 text-[34px] leading-none">
          <SailMark className="mb-[5px] h-6 w-auto" />
          ZEIL
        </a>
        <div className="nav-pill glass relative hidden md:flex">
          {marker && (
            <span
              aria-hidden
              className="nav-marker"
              style={{ "--x": `${marker.x}px`, "--w": `${marker.w}px` } as CSSProperties}
            />
          )}
          {links.map((l) => (
            <a
              key={l.id}
              ref={(el) => {
                refs.current[l.id] = el;
              }}
              href={`#${l.id}`}
              aria-current={active === l.id ? "location" : undefined}
            >
              {l.label}
            </a>
          ))}
        </div>
        <a href="#order" className="btn btn-light btn-sm hidden md:inline-flex">Beställ ett 24-pack</a>
        <button
          ref={menuButton}
          type="button"
          className="menu-button glass md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span className="menu-icon" data-open={menuOpen || undefined} aria-hidden>
            <span />
            <span />
          </span>
          {menuOpen ? "Stäng" : "Meny"}
        </button>
      </nav>
    </header>

    {/* Full-screen menu for phones. Outside the header: its backdrop blur would trap a fixed child. */}
    <div id="mobile-menu" className="menu-sheet md:hidden" data-open={menuOpen || undefined} inert={!menuOpen}>
      <nav aria-label="Mobilmeny" className="wrap flex h-full flex-col pt-28 pb-10">
        <ul className="flex flex-col gap-1">
          {links.map((l, i) => (
            <li key={l.id} style={{ "--i": i } as CSSProperties} className="menu-item">
              <a
                ref={i === 0 ? firstMenuLink : undefined}
                href={`#${l.id}`}
                onClick={(e) => goTo(e, l.id)}
                aria-current={active === l.id ? "location" : undefined}
                className="menu-link"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#order"
          onClick={(e) => goTo(e, "order")}
          className="menu-item btn btn-light mt-auto w-full"
          style={{ "--i": links.length } as CSSProperties}
        >
          Beställ ett 24-pack
        </a>
      </nav>
    </div>
    </>
  );
}
