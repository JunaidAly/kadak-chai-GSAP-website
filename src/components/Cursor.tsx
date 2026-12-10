"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * R14: a dot that follows the mouse (quickTo) and grows over links/buttons,
 * plus magnetic pull on every `.magnetic` element.
 * Only for fine pointers with hover (no touch) and without reduced motion.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const el = dot.current!;
      const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
      let shown = false;

      const move = (e: MouseEvent) => {
        if (!shown) {
          gsap.set(el, { x: e.clientX, y: e.clientY });
          gsap.to(el, { autoAlpha: 1, duration: 0.3 });
          shown = true;
        }
        xTo(e.clientX);
        yTo(e.clientY);
        const interactive = (e.target as Element | null)?.closest("a, button, input, label");
        gsap.to(el, { scale: interactive ? 2.6 : 1, duration: 0.3, overwrite: "auto" });
      };
      const leave = () => {
        gsap.to(el, { autoAlpha: 0, duration: 0.3 });
        shown = false;
      };

      window.addEventListener("mousemove", move);
      document.documentElement.addEventListener("mouseleave", leave);

      // magnetic buttons
      const cleanups = gsap.utils.toArray<HTMLElement>(".magnetic").map((b) => {
        const onMove = (e: MouseEvent) => {
          const r = b.getBoundingClientRect();
          gsap.to(b, {
            x: (e.clientX - r.left - r.width / 2) * 0.3,
            y: (e.clientY - r.top - r.height / 2) * 0.3,
            duration: 0.3,
          });
        };
        const onLeave = () => gsap.to(b, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.5)" });
        b.addEventListener("mousemove", onMove);
        b.addEventListener("mouseleave", onLeave);
        return () => {
          b.removeEventListener("mousemove", onMove);
          b.removeEventListener("mouseleave", onLeave);
        };
      });

      return () => {
        window.removeEventListener("mousemove", move);
        document.documentElement.removeEventListener("mouseleave", leave);
        cleanups.forEach((fn) => fn());
      };
    });

    return () => mm.revert();
  });

  return (
    <div
      ref={dot}
      aria-hidden="true"
      className="pointer-events-none invisible fixed top-[-10px] left-[-10px] z-[60] hidden h-5 w-5 rounded-full bg-white mix-blend-difference pointer-fine:block"
    />
  );
}
