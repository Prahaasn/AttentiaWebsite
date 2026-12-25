"use client";

import { useEffect, useRef } from "react";
import { createRoad } from "./road";
import { LINKS } from "./links";

/** The end of the drive: the same road the next morning, slowing down as it comes into view. */
export function Arrival() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const road = createRoad(el, () => -0.16);
    if (!road) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let prev = performance.now();
    let distance = 0;
    let speed = 14;
    const onResize = () => road.resize();
    window.addEventListener("resize", onResize);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      const box = el.getBoundingClientRect();
      if (box.top > innerHeight || box.bottom < 0) return;
      const seen = Math.min(1, (innerHeight - box.top) / box.height);
      speed += (14 * (1 - seen * 0.72) - speed) * (1 - Math.exp(-dt * 1.5));
      if (!still.matches) distance += speed * dt;
      road.draw({ distance, time: still.matches ? 0 : now / 1000, day: 1, carAhead: 140, brake: 0 });
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      road.dispose();
    };
  }, []);

  return (
    <section className="arrival" id="contact">
      <canvas ref={canvas} aria-hidden="true" />
      <div className="arrival-copy">
        <h2>Get everyone home.</h2>
        <p>If you drive, run a fleet, or have a kid who just got their license, we&rsquo;d like to hear from you.</p>
        <a className="button" href={LINKS.email}>
          Email Prahaas
        </a>
      </div>
      <footer>
        <p>&copy; 2026 Attentia</p>
        <nav aria-label="Elsewhere">
          <a href={LINKS.linkedin}>LinkedIn</a>
          <a href={LINKS.cbs}>CBS 17 story</a>
          <a href={LINKS.incabinProfile}>InCabin profile</a>
          <a href={LINKS.demo}>Demo video</a>
        </nav>
      </footer>
    </section>
  );
}
