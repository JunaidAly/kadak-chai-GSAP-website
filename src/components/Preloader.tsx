"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { firstFramesReady } from "@/lib/preload";
import { KadakMark } from "./Logo";

const MAX_WAIT = 8000; // never block the page longer than this

// Covers the page until scene A's first frames are decoded, then fades out
// and re-measures every ScrollTrigger.
export default function Preloader() {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const timeout = new Promise<void>((r) => setTimeout(r, MAX_WAIT));

    Promise.race([firstFramesReady, timeout]).then(() => {
      if (cancelled) return;
      ScrollTrigger.refresh();
      gsap.to(ref.current, {
        autoAlpha: 0,
        duration: 0.6,
        ease: "power2.out",
        onComplete: () => setDone(true),
      });
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={ref}
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-cream"
    >
      <div className="flex flex-col items-center gap-4">
        <KadakMark className="h-20 w-auto" />
        <span className="font-display text-3xl font-black tracking-tight">Kadak Chai</span>
        <span className="h-px w-24 overflow-hidden bg-ink/15">
          <span className="block h-full w-1/3 animate-[loader_1.1s_ease-in-out_infinite] bg-terracotta" />
        </span>
        <span className="sr-only">Loading</span>
      </div>
    </div>
  );
}
