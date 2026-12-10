"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { markFirstFramesReady, waitForFrames } from "@/lib/preload";

type Props = {
  folder: string; // '/frames/sceneA' (mobile frames in '/frames/sceneA-m')
  count: number; // desktop frame count
  mobileCount?: number; // mobile frame count (defaults to count)
  length?: number; // scroll distance while pinned (px)
  fit?: "cover" | "contain";
  bg?: string;
  eager?: boolean; // load frames on mount; otherwise when ~2 viewports away
  preload?: number; // wait for this many frames, then signal the Preloader
  feather?: number; // 0-1: where the frame's edges start fading into bg (1 = no fade)
  id?: string;
  className?: string;
  children?: React.ReactNode;
};

/**
 * R4: scroll-scrubbed image sequence on a canvas.
 * Text overlays use data-in / data-out (0-1 on the same timeline).
 */
export default function ImageSequence({
  folder,
  count,
  mobileCount,
  length = 3000,
  fit = "contain",
  bg = "#F2E8DA",
  eager = false,
  preload,
  feather = 0.72,
  id,
  className = "",
  children,
}: Props) {
  const wrap = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const section = wrap.current!;
      const canvas = cv.current!;
      const ctx = canvas.getContext("2d")!;
      const mobile = window.innerWidth < 768;
      const dir = mobile ? `${folder}-m` : folder; // mobile frames in a separate folder
      const n = mobile ? (mobileCount ?? count) : count;

      const imgs = Array.from({ length: n }, () => new Image());
      const st = { f: 0 };
      let last = -1;

      const draw = () => {
        // if this frame hasn't loaded yet, show the nearest earlier loaded frame
        let i = Math.round(st.f);
        while (i > 0 && !(imgs[i].complete && imgs[i].naturalWidth)) i--;
        const im = imgs[i];
        if (!im.complete || !im.naturalWidth) return;
        if (i === last) return;
        last = i;

        const cw = canvas.width;
        const ch = canvas.height;
        const r =
          fit === "cover"
            ? Math.max(cw / im.naturalWidth, ch / im.naturalHeight)
            : Math.min(cw / im.naturalWidth, ch / im.naturalHeight);
        const w = im.naturalWidth * r;
        const h = im.naturalHeight * r;
        const x = (cw - w) / 2;
        const y = (ch - h) / 2;

        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(im, x, y, w, h);

        // Fade the frame's shaded edges into the page so there's no visible box.
        if (feather < 1) {
          ctx.save();
          ctx.globalCompositeOperation = "destination-in";
          ctx.translate(x + w / 2, y + h / 2);
          ctx.scale(w / 2, h / 2);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
          g.addColorStop(feather, "#000");
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(-1, -1, 2, 2);
          ctx.restore();
        }
      };

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio, 2); // cap DPR at 2
        canvas.width = canvas.clientWidth * dpr;
        canvas.height = canvas.clientHeight * dpr;
        last = -1;
        draw();
      };
      resize();
      window.addEventListener("resize", resize);

      // ---- loading ----
      let started = false;
      const load = () => {
        if (started) return;
        started = true;
        imgs.forEach((im, i) => {
          im.onload = () => draw(); // redraws only if this frame is now the best match
          im.src = `${dir}/${String(i + 1).padStart(4, "0")}.webp`;
        });
        if (preload) waitForFrames(imgs, preload).then(markFirstFramesReady);
      };

      if (eager) load();
      else
        ScrollTrigger.create({
          trigger: section,
          start: "top 300%", // section top is 2 viewports below the fold
          end: "max",
          once: true,
          onEnter: load,
        });

      // ---- scroll timeline ----
      const mm = gsap.matchMedia(section);
      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (mctx) => {
          const { reduce } = mctx.conditions as Record<string, boolean>;

          if (reduce) {
            // no pin, no scrub: show the final frame, text stays static (see motion-reduce classes)
            st.f = n - 1;
            last = -1;
            draw();
            return;
          }

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: `+=${length}`,
              scrub: 0.5,
              pin: true,
            },
          });
          tl.to(st, { f: n - 1, snap: "f", ease: "none", duration: 1, onUpdate: draw }, 0);

          gsap.utils.toArray<HTMLElement>("[data-in]").forEach((el) => {
            tl.fromTo(
              el,
              { autoAlpha: 0, y: 40 },
              { autoAlpha: 1, y: 0, duration: 0.08 },
              parseFloat(el.dataset.in!),
            );
            if (el.dataset.out)
              tl.to(el, { autoAlpha: 0, y: -40, duration: 0.08 }, parseFloat(el.dataset.out));
          });
        },
      );

      return () => {
        window.removeEventListener("resize", resize);
        mm.revert();
      };
    },
    { scope: wrap },
  );

  return (
    <section
      ref={wrap}
      id={id}
      className={`relative h-svh overflow-hidden ${className}`}
      style={{ background: bg }}
    >
      <canvas ref={cv} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      {children}
    </section>
  );
}
