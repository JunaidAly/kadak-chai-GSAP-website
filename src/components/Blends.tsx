"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import Reveal from "./Reveal";

type Blend = {
  name: string;
  line: string;
  notes: string[];
  strength: number; // 1-5
  price: number;
  image: string;
  accent: string; // label colour on the pack
};

const blends: Blend[] = [
  {
    name: "Elaichi",
    line: "Green cardamom, crushed fresh into every batch.",
    notes: ["Cardamom", "Floral"],
    strength: 2,
    price: 1250,
    image: "/images/blend-elaichi.png",
    accent: "#5E7046",
  },
  {
    name: "Masala",
    line: "Ginger, clove and cinnamon. Warmth in a cup.",
    notes: ["Ginger", "Clove", "Cinnamon"],
    strength: 3,
    price: 1400,
    image: "/images/blend-masala.png",
    accent: "#B5541C",
  },
  {
    name: "Karak",
    line: "Extra strong, extra milky. Our boldest pour.",
    notes: ["Assam CTC", "Malty"],
    strength: 5,
    price: 1350,
    image: "/images/blend-karak.png",
    accent: "#2B1D14",
  },
  {
    name: "Kashmiri",
    line: "Pink, nutty and slow. Topped with pistachio.",
    notes: ["Pistachio", "Almond"],
    strength: 1,
    price: 1800,
    image: "/images/blend-kashmiri.png",
    accent: "#C27E7E",
  },
];

const pkr = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });

/** Add button with a short "Added" confirmation (click/tap, never hover-only). */
function AddButton({
  label,
  className = "",
  variant = "dark",
}: {
  label: string;
  className?: string;
  variant?: "dark" | "light";
}) {
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(t);
  }, [added]);

  return (
    <button
      type="button"
      onClick={() => setAdded(true)}
      aria-label={label}
      className={`magnetic inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta ${
        added
          ? "bg-terracotta text-cream"
          : variant === "light"
            ? "bg-cream text-ink hover:bg-terracotta hover:text-cream"
            : "bg-ink text-cream hover:bg-terracotta"
      } ${className}`}
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {added ? <path d="M3 8.5l3.2 3L13 4.5" /> : <path d="M8 3v10M3 8h10" />}
      </svg>
      <span aria-live="polite">{added ? "Added" : "Add to bag"}</span>
    </button>
  );
}

function Strength({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2" aria-label={`Strength ${value} out of 5`}>
      <span className="text-xs tracking-[0.15em] text-ink/55 uppercase">Strength</span>
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className={`size-1.5 rounded-full ${i < value ? "bg-ink" : "bg-ink/15"}`} />
        ))}
      </span>
    </div>
  );
}

function BlendCard({ b, index }: { b: Blend; index: number }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-[1.75rem] bg-[#F8F2E9] shadow-[0_1px_0_rgba(43,29,20,0.06),0_24px_48px_-32px_rgba(43,29,20,0.35)] md:w-[min(25rem,28vw)]">
      {/* image panel: 4:5 pack shot, parallax wrapper is larger than the panel */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#E7DECE] md:aspect-auto md:h-[min(24rem,26vw,42svh)]">
        <div className="blend-img absolute inset-[-8%] will-change-transform">
          <Image
            src={b.image}
            alt={`${b.name} chai, 250 g kraft pouch`}
            fill
            sizes="(min-width: 768px) 28vw, 92vw"
            className="object-cover object-[50%_58%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>
        <span className="absolute top-4 left-5 font-display text-sm text-ink/60 tabular-nums">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span
          className="absolute top-4 right-4 size-3 rounded-full ring-2 ring-[#F8F2E9]"
          style={{ background: b.accent }}
          aria-hidden="true"
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5 md:p-6">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-display text-3xl leading-none font-black tracking-tight md:text-4xl">
            {b.name}
          </h3>
          <span className="font-display text-lg font-semibold whitespace-nowrap tabular-nums">
            Rs {pkr.format(b.price)}
          </span>
        </div>
        <p className="text-[15px] leading-snug text-ink/70">{b.line}</p>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <ul className="flex flex-wrap gap-1.5" aria-label="Tasting notes">
            {b.notes.map((n) => (
              <li key={n} className="rounded-full border border-ink/12 px-2.5 py-1 text-xs text-ink/75">
                {n}
              </li>
            ))}
          </ul>
          <Strength value={b.strength} />
        </div>

        <AddButton label={`Add ${b.name} to bag`} className="mt-auto w-full" />
      </div>
    </article>
  );
}

/** Last card: the undecided visitor's answer, and a little more horizontal travel. */
function SamplerCard() {
  return (
    <article className="flex flex-col justify-between rounded-[1.75rem] bg-ink p-6 text-cream md:w-[min(22rem,24vw)] md:p-8">
      <span className="text-xs tracking-[0.25em] text-cream/60 uppercase">Can&apos;t choose?</span>
      <div className="py-10">
        <h3 className="font-display text-4xl leading-[0.95] font-black tracking-tight md:text-5xl">
          The sampler box
        </h3>
        <p className="mt-4 text-cream/70">All four blends, 100 g each. The best way to find your cup.</p>
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex gap-1.5" aria-hidden="true">
          {blends.map((b) => (
            <span key={b.name} className="h-1.5 flex-1 rounded-full" style={{ background: b.accent }} />
          ))}
        </div>
        <div className="flex items-baseline justify-between">
          <span className="font-display text-2xl font-semibold tabular-nums">Rs 2,400</span>
          <span className="text-sm text-cream/60 line-through tabular-nums">Rs 2,900</span>
        </div>
        <AddButton
          label="Add the sampler box to bag"
          variant="light"
          className="w-full"
        />
      </div>
    </article>
  );
}

/**
 * R7 horizontal scroll (desktop) + R6 parallax on each pack image.
 * Mobile (<768px): plain vertical stack, vertical parallax only.
 */
export default function Blends() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = ref.current!;
      const track = section.querySelector<HTMLElement>(".blends-track")!;
      const mm = gsap.matchMedia(section);

      mm.add(
        {
          desktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
          mobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const { desktop } = ctx.conditions as Record<string, boolean>;
          const imgs = gsap.utils.toArray<HTMLElement>(".blend-img");

          if (desktop) {
            const dist = () => track.scrollWidth - window.innerWidth;
            const hz = gsap.to(track, {
              x: () => -dist(),
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: () => "+=" + dist(),
                scrub: 1,
                pin: true,
                invalidateOnRefresh: true,
              },
            });

            // parallax along the horizontal movement
            imgs.forEach((img) => {
              gsap.fromTo(
                img,
                { xPercent: -5 },
                {
                  xPercent: 5,
                  ease: "none",
                  scrollTrigger: {
                    trigger: img.parentElement,
                    containerAnimation: hz,
                    start: "left right",
                    end: "right left",
                    scrub: true,
                  },
                },
              );
            });
          } else {
            // R6: vertical parallax while the stacked cards scroll past
            imgs.forEach((img) => {
              gsap.fromTo(
                img,
                { yPercent: -5 },
                {
                  yPercent: 5,
                  ease: "none",
                  scrollTrigger: {
                    trigger: img.parentElement,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            });
          }
        },
      );

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="blends"
      className="relative overflow-hidden bg-cream py-24 md:flex md:h-svh md:flex-col md:justify-center md:py-0"
    >
      <Reveal className="mb-10 flex items-end justify-between gap-6 px-6 md:mb-10 md:px-12">
        <div>
          <span className="mb-4 block text-sm font-medium tracking-[0.3em] text-terracotta uppercase">
            04 — Blends
          </span>
          <h2
            data-split
            className="font-display text-5xl leading-none font-black tracking-tight md:text-7xl"
          >
            The blends
          </h2>
        </div>
        <p data-reveal data-delay="0.2" className="hidden max-w-xs text-ink/70 md:block">
          250 g pouches, packed the week you order. Every blend starts with Assam and elaichi.
        </p>
      </Reveal>

      <div className="blends-track flex flex-col gap-5 px-6 md:w-max md:flex-row md:items-stretch md:gap-6 md:px-12">
        {blends.map((b, i) => (
          <BlendCard key={b.name} b={b} index={i} />
        ))}
        <SamplerCard />
      </div>
    </section>
  );
}
