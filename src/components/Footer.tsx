"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

const columns = [
  { title: "Shop", links: ["Blends", "Gift boxes", "Wholesale"] },
  { title: "Company", links: ["Story", "Journal", "Contact"] },
  { title: "Follow", links: ["Instagram", "TikTok", "WhatsApp"] },
];

/**
 * R11 footer reveal. The footer is fixed underneath <main> (z-0 vs z-10);
 * the transparent spacer below <main> is one screen tall, so scrolling through
 * it uncovers the footer. The spacer is also the "#order" anchor and the
 * trigger for the animations (a fixed element can't be used as a trigger).
 */
export default function Footer() {
  const spacer = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia(foot.current!);
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = { trigger: spacer.current, start: "top 45%", toggleActions: "play none none reverse" };

        SplitText.create(".footer-wordmark", {
          type: "words,chars", // words keep the space between KADAK and CHAI
          mask: "chars",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.chars, {
              yPercent: 105,
              duration: 1,
              stagger: 0.04,
              ease: "power4.out",
              scrollTrigger: trigger,
            }),
        });

        gsap.from(".footer-reveal", {
          autoAlpha: 0,
          y: 30,
          duration: 0.8,
          stagger: 0.04,
          ease: "power3.out",
          scrollTrigger: { ...trigger, start: "top 75%" },
        });
      });
      return () => mm.revert();
    },
    { scope: foot },
  );

  return (
    <>
      <div ref={spacer} id="order" className="h-svh" aria-hidden="true" />

      <footer
        ref={foot}
        className="fixed inset-x-0 bottom-0 z-0 flex h-svh flex-col justify-between overflow-hidden bg-terracotta text-cream"
      >
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-3 gap-x-6 gap-y-10 px-6 pt-16 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:gap-12 md:px-12 md:pt-24">
          <div className="footer-reveal col-span-3 max-w-sm md:col-span-1">
            <h2 className="font-display text-3xl font-black tracking-tight">
              One cup a week, in your inbox.
            </h2>
            <p className="mt-3 text-cream/80">New blends, brewing tips, no spam.</p>
            <div className="mt-6 flex rounded-full border border-cream/40 p-1">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                placeholder="you@email.com"
                className="min-w-0 flex-1 bg-transparent px-4 text-cream placeholder:text-cream/60 focus:outline-none"
              />
              <button
                type="button"
                className="magnetic rounded-full bg-cream px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-cream"
              >
                Subscribe
              </button>
            </div>
          </div>

          {columns.map((c) => (
            <div key={c.title}>
              <h3 className="footer-reveal text-sm tracking-[0.2em] text-cream/60 uppercase">{c.title}</h3>
              <ul className="mt-4 space-y-2">
                {c.links.map((l) => (
                  <li key={l} className="footer-reveal">
                    <a href="#" className="hover:underline">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="px-4 pb-4 md:px-8">
          <p
            aria-label="Kadak Chai"
            className="footer-wordmark font-display text-[13.5vw] leading-[0.8] font-black tracking-tighter whitespace-nowrap"
          >
            KADAK CHAI
          </p>
          <p className="mt-4 text-sm text-cream/70">© 2026 Kadak Chai. A fictional brand.</p>
        </div>
      </footer>
    </>
  );
}
