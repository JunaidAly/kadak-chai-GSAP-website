import Hero from "@/components/Hero";
import ImageSequence from "@/components/ImageSequence";
import Blends from "@/components/Blends";
import WhyUs from "@/components/WhyUs";
import Footer from "@/components/Footer";
import Preloader from "@/components/Preloader";
import Cursor from "@/components/Cursor";
import Navbar from "@/components/Navbar";

/** Left-side copy for a scene: two beats that swap on the sequence's timeline. */
function SceneCopy({ index, title, line }: { index: string; title: string; line: string }) {
  return (
    <div className="absolute inset-x-6 top-24 z-10 md:inset-x-auto md:top-1/2 md:left-16 md:max-w-[36vw] md:-translate-y-1/2">
      <span className="mb-6 block text-sm font-medium tracking-[0.3em] text-terracotta uppercase">
        {index}
      </span>
      {/* both beats share one grid cell; with reduced motion they stack instead */}
      <div className="grid">
        <h2
          data-in="0.05"
          data-out="0.45"
          className="col-start-1 row-start-1 font-display text-5xl leading-[0.9] font-black tracking-tight motion-reduce:row-start-auto md:text-7xl lg:text-8xl"
        >
          {title}
        </h2>
        <p
          data-in="0.55"
          className="col-start-1 row-start-1 font-display text-4xl leading-[0.95] italic motion-reduce:row-start-auto motion-reduce:mt-6 md:text-6xl"
        >
          {line}
        </p>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Preloader />
      <Cursor />
      <Navbar />
      {/* R11: main sits above the fixed footer and has its own background */}
      <main className="relative z-10 bg-cream">
        <Hero />

        <ImageSequence id="story" folder="/frames/sceneA" count={300} mobileCount={240} length={3000} eager preload={30}>
          <SceneCopy index="01 — Leaves" title="Assam leaves." line="Boiled, never dipped." />
        </ImageSequence>

        <ImageSequence folder="/frames/sceneB" count={600} mobileCount={480} length={3500}>
          <SceneCopy index="02 — Milk" title="Full cream milk." line="Slow boiled till it blushes." />
        </ImageSequence>

        <ImageSequence folder="/frames/sceneC" count={900} mobileCount={720} length={4000}>
          <SceneCopy
            index="03 — Pour"
            title="Poured from a height."
            line="The way chai is meant to be."
          />
        </ImageSequence>

        <Blends />
        <WhyUs />
      </main>
      <Footer />
    </>
  );
}
