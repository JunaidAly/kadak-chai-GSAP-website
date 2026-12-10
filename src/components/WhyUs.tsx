"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import Reveal from "./Reveal";

// each card a different warm tone, light to dark like chai brewing
const reasons = [
  {
    no: "01",
    title: "Fresh small batches",
    body: "Blended and packed in batches of a few hundred pouches, never sitting in a warehouse.",
    bg: "#E6C7A1", // milky tan
    fg: "#2B1D14",
  },
  {
    no: "02",
    title: "No artificial flavour",
    body: "Real spices, real leaves. If it isn't from a plant, it isn't in the pouch.",
    bg: "#B5541C", // terracotta
    fg: "#F2E8DA",
  },
  {
    no: "03",
    title: "Delivered across Pakistan",
    body: "From Karachi to Gilgit, at your door in 2 to 5 working days.",
    bg: "#5A2E17", // strong brew
    fg: "#F2E8DA",
  },
];

/** R10: sticky cards; each one shrinks and dims as the next slides over it. */
export default function WhyUs() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia(ref.current!);
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".why-card");
        cards.forEach((c, i) => {
          if (i === cards.length - 1) return;
          gsap.to(c, {
            scale: 0.9,
            opacity: 0.4,
            ease: "none",
            scrollTrigger: {
              trigger: cards[i + 1],
              start: "top bottom",
              end: "top 10%",
              scrub: true,
            },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="why" className="relative bg-cream px-6 pt-24 pb-[10vh] md:px-12">
      <Reveal className="mx-auto max-w-[1440px]">
        <h2
          data-split
          className="mb-12 max-w-3xl font-display text-5xl leading-none font-black tracking-tight md:mb-16 md:text-7xl"
        >
          Why <span className="text-terracotta italic">Kadak</span>?
        </h2>
      </Reveal>

      <div className="mx-auto flex max-w-[1440px] flex-col gap-[6vh]">
        {reasons.map((r) => (
          <article
            key={r.no}
            className="why-card sticky top-[10vh] flex h-[80vh] origin-top flex-col justify-between rounded-[2rem] p-8 md:p-16"
            style={{ background: r.bg, color: r.fg }}
          >
            <span className="font-display text-2xl md:text-3xl">{r.no}</span>
            <div className="max-w-3xl">
              <h3 className="font-display text-5xl leading-[0.95] font-black tracking-tight md:text-8xl">
                {r.title}
              </h3>
              <p className="mt-6 max-w-xl text-lg opacity-80 md:text-2xl">{r.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
