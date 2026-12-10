"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { firstFramesReady } from "@/lib/preload";

/**
 * R3: pinned hero.
 *  - load:   headline chars rise in, then subtext + buttons fade up
 *  - scroll: (pinned, scrubbed) copy drifts up and fades, video scales down
 *            and slides to the centre, handing off to scene A
 *
 * Intro tweens and scroll tweens target different elements (.hero-headline vs
 * .hero-out-1 etc.) so they never fight over the same properties.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const media = section.querySelector<HTMLElement>(".hero-media")!;
      const video = section.querySelector<HTMLVideoElement>("video")!;
      const hidden = ".hero-headline, .hero-sub, .hero-btn"; // start invisible (see className)

      const mm = gsap.matchMedia(section); // scope selectors to the hero

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
          desktop: "(min-width: 768px)",
        },
        (ctx) => {
          const { reduce, desktop } = ctx.conditions as Record<string, boolean>;

          if (reduce) {
            gsap.set(hidden, { autoAlpha: 1 });
            video.pause();
            return;
          }

          // ---- intro: runs once the Preloader lifts (scene A's first frames ready) ----
          let alive = true;
          const intro = () => {
            if (!alive) return;
            gsap.set(".hero-headline", { autoAlpha: 1 });
            SplitText.create(".hero-headline", {
              type: "words,chars",
              mask: "words",
              wordsClass: "split-word",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.chars, {
                  yPercent: 110,
                  duration: 0.9,
                  stagger: 0.025,
                  ease: "power4.out",
                  delay: 0.35,
                }),
            });
            gsap.fromTo(
              ".hero-sub, .hero-btn",
              { autoAlpha: 0, y: 24 },
              { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power3.out", delay: 1.05 },
            );
          };
          // ctx.add runs it inside the matchMedia context, so mm.revert() cleans it up
          Promise.race([firstFramesReady, new Promise((r) => setTimeout(r, 8000))]).then(() =>
            ctx.add(intro),
          );

          // ---- scroll (pinned) ----
          // distance from the video's centre to the viewport centre (layout box, ignores transforms)
          const toCenter = () =>
            section.clientWidth / 2 - (media.offsetLeft + media.offsetWidth / 2);

          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: desktop ? "+=1200" : "+=800",
                scrub: 0.6,
                pin: true,
                invalidateOnRefresh: true,
              },
            })
            .to(".hero-out-1", { y: -140, autoAlpha: 0, duration: 0.6 }, 0)
            .to(".hero-out-2", { y: -110, autoAlpha: 0, duration: 0.6 }, 0.06)
            .to(".hero-out-3", { y: -90, autoAlpha: 0, duration: 0.6 }, 0.12)
            .to(media, { x: toCenter, scale: 0.85, duration: 1 }, 0);

          return () => {
            alive = false; // media query changed / unmounted before the intro started
          };
        },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-svh overflow-hidden bg-cream">
      <noscript>
        <style>{`.hero-headline,.hero-sub,.hero-btn{visibility:visible!important}`}</style>
      </noscript>

      {/* Video: right side on desktop, bottom on mobile.
          hero.mp4 is colour-matched to #F2E8DA around the cup; its darker, shaded
          edges are faded out with a radial mask so there's no visible box.
          (No multiply: on a non-white video it would darken the box and erase the steam.) */}
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center px-6 pb-8 md:items-center md:justify-end md:px-8 md:pb-0">
        <div className="hero-media aspect-video w-full will-change-transform md:w-[58vw] md:max-w-250">
          <video
            className="h-full w-full object-cover mask-[radial-gradient(ellipse_closest-side_at_50%_52%,#000_72%,transparent_100%)]"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/video/hero-poster.jpg"
            aria-hidden="true"
          >
            <source src="/video/hero.mp4" type="video/mp4" />
          </video>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] items-start px-6 pt-28 md:items-center md:px-12 md:pt-0">
        <div className="max-w-xl">
          <div className="hero-out-1">
            <h1 className="hero-headline invisible font-display text-5xl sm:text-6xl font-black leading-[0.9] tracking-tight md:text-8xl">
              Kadak.
              <br />
              Every single <span className="italic text-terracotta">time.</span>
            </h1>
          </div>
          <div className="hero-out-2">
            <p className="hero-sub invisible mt-8 max-w-md text-lg leading-relaxed text-ink/75 md:text-xl">
              Assam leaves, full cream milk and patience. Small-batch chai blends, brewed the way
              your nani taught you.
            </p>
          </div>
          <div className="hero-out-3 mt-10 flex flex-wrap gap-4">
            <a
              href="#order"
              className="hero-btn magnetic invisible rounded-full bg-terracotta px-8 py-4 font-medium text-cream transition-colors hover:bg-ink"
            >
              Order now
            </a>
            <a
              href="#blends"
              className="hero-btn invisible rounded-full border border-ink/30 px-8 py-4 font-medium transition-colors hover:border-ink hover:bg-ink hover:text-cream"
            >
              Explore blends
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
