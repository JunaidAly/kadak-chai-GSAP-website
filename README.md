# Kadak Chai

A scroll-animated, cinematic website for a fictional chai brand, built with
Next.js 16, Tailwind CSS v4, GSAP (ScrollTrigger + SplitText) and Lenis.

- Pinned hero with video, three canvas image-sequence scenes scrubbed by scroll
- Horizontal-scroll blends section with parallax, stacking "why us" cards
- Footer reveal, magnetic cursor, morphing scroll navbar
- Respects `prefers-reduced-motion`

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Assets

- `public/frames/scene{A,B,C}` (+ `-m` for mobile): JPG frame sequences extracted from `raw/*.mp4`
- `scripts/make-icons.py`: logo + favicon from `references/kadak-logo-original.jpg`
- `scripts/make-packs.sh`: blend pack images
- `scripts/placeholder-frames.sh`: placeholder frames if you have no footage yet

## Deploy

Configured for Vercel (`vercel.json`). Import the repo at vercel.com/new; no environment
variables are needed.
