"use client";

import { useEffect, useState } from "react";
import Logo from "./Logo";

/**
 * Morphing scroll navbar, adapted from 21st.dev "Morphing Scroll Navbar"
 * (https://21st.dev/@laziekiki/components/morphing-scroll-navbar), restyled in
 * Kadak Chai tokens:
 *  - at the top: full-width and transparent, sitting on the hero
 *  - scrolled:   floats as a blurred cream capsule
 *  - scrolling down: compacts to logo + Order (links fold away); scrolling up restores them
 *  - thin terracotta reading-progress bar + the current section's link is underlined
 * window.scrollY works with Lenis, which scrolls the window itself.
 */
const links = [
  { label: "Story", href: "#story" },
  { label: "Blends", href: "#blends" },
  { label: "Why us", href: "#why" },
];

const spring = "ease-[cubic-bezier(.34,1.25,.5,1)]";

export default function Navbar() {
  const [atTop, setAtTop] = useState(true);
  const [down, setDown] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("");
  const [atFooter, setAtFooter] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;

      setAtTop(y < 8);
      if (delta > 4) setDown(true);
      else if (delta < -4) setDown(false);

      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);

      // last section whose top has passed a third of the way down the screen
      const marker = window.innerHeight * 0.34;
      let next = "";
      for (const l of links) {
        const el = document.getElementById(l.href.slice(1));
        if (el && el.getBoundingClientRect().top <= marker) next = l.href;
      }
      setActive(next);

      // the fixed footer (R11) has its own links + CTA; slide the nav away so it
      // doesn't sit on top of the footer heading
      const order = document.getElementById("order");
      setAtFooter(!!order && order.getBoundingClientRect().top < window.innerHeight * 0.55);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const floating = !atTop;
  const compact = floating && down;

  return (
    <>
      <div
        aria-hidden="true"
        className={`fixed inset-x-0 top-0 z-40 h-0.5 origin-left bg-terracotta transition-opacity will-change-transform ${atFooter ? "opacity-0" : ""}`}
        style={{ transform: `scaleX(${progress})` }}
      />

      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-3 transition-[translate,opacity] duration-500 ease-out motion-reduce:transition-none md:px-6 ${
          atFooter ? "-translate-y-[130%] opacity-0" : ""
        }`}
        inert={atFooter}
      >
        <nav
          aria-label="Primary"
          className={`pointer-events-auto flex w-full items-center justify-between gap-4 rounded-full border transition-[max-width,height,margin,padding,background-color,border-color,box-shadow] duration-500 motion-reduce:transition-none ${spring} ${
            floating
              ? `mt-3 h-16 border-ink/10 bg-cream/90 pr-2 pl-4 shadow-[0_1px_0_rgb(255_255_255/0.55)_inset,0_14px_40px_-20px_rgb(43_29_20/0.45)] backdrop-blur-lg backdrop-saturate-150 md:pl-5 ${
                  compact ? "max-w-120" : "max-w-240"
                }`
              : "mt-0 h-24 max-w-360 border-transparent px-1 sm:px-3 md:h-32 md:px-6"
          }`}
        >
          <a href="#" aria-label="Kadak Chai, back to top" className="shrink-0">
            <Logo compact={floating} />
          </a>

          <ul
            // mobile: links only at the top; once floating there's room for logo + Order only
            className={`items-center overflow-hidden text-[13px] font-medium sm:text-sm transition-[max-width,opacity,gap,transform] duration-500 motion-reduce:transition-none md:flex md:text-[15px] ${spring} ${
              floating ? "hidden" : "flex"
            } ${
              compact
                ? "pointer-events-none max-w-0 -translate-y-2 gap-0 opacity-0"
                : "max-w-xl gap-3.5 opacity-100 sm:gap-5 md:gap-9"
            }`}
          >
            {links.map((l) => {
              const current = active === l.href;
              return (
                <li key={l.href}>
                  <a
                    href={l.href}
                    tabIndex={compact ? -1 : undefined}
                    aria-current={current ? "location" : undefined}
                    className={`relative inline-block py-2 whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-terracotta after:transition-transform after:duration-300 hover:text-ink hover:after:scale-x-100 ${
                      current ? "text-ink after:scale-x-100" : "text-ink/65 after:scale-x-0"
                    }`}
                  >
                    {l.label}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* The hero already has the big "Order now", so this one appears once the nav floats.
              Always rendered (Cursor binds .magnetic once on mount), just hidden at the top. */}
          <a
            href="#order"
            tabIndex={floating ? undefined : -1}
            aria-hidden={floating ? undefined : true}
            className={`magnetic shrink-0 rounded-full bg-terracotta px-5 py-2.5 text-sm font-medium text-cream transition-[background-color,opacity,scale] duration-300 hover:bg-ink motion-reduce:transition-none ${
              floating ? "scale-100 opacity-100" : "pointer-events-none invisible absolute scale-90 opacity-0"
            }`}
          >
            Order now
          </a>
        </nav>
      </header>
    </>
  );
}
