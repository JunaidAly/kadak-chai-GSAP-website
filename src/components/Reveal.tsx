"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

type Props = {
  children: React.ReactNode;
  className?: string;
};

/**
 * Scroll-in animations for everything inside it.
 *   data-reveal             fade + slide up on enter (R2)
 *   data-delay="0.1"        extra delay in seconds for that element
 *   data-split              big heading: words rise out of a mask (R8)
 * Reduced-motion users get the content without any animation (R15).
 */
export default function Reveal({ children, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia(ref.current!); // scope selectors to this Reveal

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.from(el, {
            autoAlpha: 0,
            y: 40,
            duration: 0.9,
            ease: "power3.out",
            delay: parseFloat(el.dataset.delay || "0"),
            scrollTrigger: { trigger: el, start: "top 85%" },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
          SplitText.create(el, {
            type: "words",
            mask: "words",
            wordsClass: "split-word", // masks get "split-word-mask" (padded in globals.css)
            autoSplit: true, // re-split after fonts load / on resize
            onSplit: (self) =>
              gsap.from(self.words, {
                yPercent: 110,
                duration: 0.9,
                stagger: 0.08,
                ease: "power4.out",
                scrollTrigger: { trigger: el, start: "top 80%" },
              }),
          });
        });
        // matchMedia reverts these tweens and splits on unmount or when the query stops matching
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
