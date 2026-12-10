import Image from "next/image";

/**
 * Kadak Chai mark: steaming kulhad with an elaichi pod (public/kadak-mark.png, 209x320, transparent).
 * Original artwork: references/kadak-logo-original.jpg. The favicon (app/icon.png)
 * and iPhone icon (app/apple-icon.png) come from the same file; regenerate all
 * three with `py scripts/make-icons.py`.
 */
export function KadakMark({ className = "h-12 w-auto", preload = false }: { className?: string; preload?: boolean }) {
  return (
    <Image
      src="/kadak-mark.png"
      alt=""
      aria-hidden="true"
      width={209}
      height={320}
      preload={preload}
      className={className}
    />
  );
}

/** Mark + wordmark + small tagline, used in the navbar. */
export default function Logo({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    // The cup body is the bottom ~65% of the image (steam above). items-end lines
    // the cup's base up with the text's last baseline so the steam rises above the
    // wordmark instead of pushing the cup below it.
    <span className={`inline-flex items-end gap-2 ${className}`}>
      <KadakMark
        className={`-mt-3 w-auto shrink-0 ${compact ? "h-10" : "h-10 sm:h-[54px]"}`}
        preload
      />
      <span className="flex flex-col pb-[3px]">
        <span className="font-display text-xl leading-none font-black tracking-tight whitespace-nowrap sm:text-2xl">
          Kadak Chai
        </span>
        <span
          className={`mt-1.5 hidden text-[10px] leading-none font-medium tracking-[0.28em] text-ink/60 uppercase ${compact ? "" : "sm:block"}`}
        >
          Chai house · Est. 2026
        </span>
      </span>
    </span>
  );
}
