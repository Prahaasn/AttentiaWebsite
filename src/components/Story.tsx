"use client";

import { useEffect, useRef } from "react";
import { Talk } from "./Talk";
import { LINKS } from "./links";

export function Story() {
  const root = useRef<HTMLElement>(null);

  // The centre line of the page is a lane line: it slides past as you scroll, and headlights lead the way down it.
  useEffect(() => {
    const el = root.current!;
    let raf = 0;
    const update = () => {
      raf = 0;
      const box = el.getBoundingClientRect();
      const y = Math.max(0, Math.min(box.height, innerHeight * 0.6 - box.top));
      el.style.setProperty("--y", `${y}px`);
    };
    const queue = () => (raf ||= requestAnimationFrame(update));
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <section ref={root} className="story" id="story">
      <h2>The road here</h2>
      <span className="lane" aria-hidden="true" />
      <span className="lane-lights" aria-hidden="true" />

      <ol>
        <li>
          <div className="story-text">
            <time dateTime="2025-06">June 2025</time>
            <h3>On the evening news</h3>
            <p>
              CBS 17 covered the first prototype, back when it was called FocusDrive. This is what it saw on air: a face,
              a phone, and a warning.
            </p>
            <a href={LINKS.cbs}>Read the CBS 17 story</a>
          </div>
          <a className="story-media" href={LINKS.cbs} tabIndex={-1} aria-hidden="true">
            <img src="/images/cbs17-detection.webp" alt="" width={1400} height={776} loading="lazy" />
          </a>
        </li>

        <li>
          <div className="story-text">
            <time dateTime="2025">2025</time>
            <h3>At MIT</h3>
            <p>
              The distracted-driving research behind the device was presented at MIT&rsquo;s undergraduate research
              conference.
            </p>
          </div>
          <div className="story-media">
            <img src="/images/prototype.webp" alt="The black 3D-printed prototype on a wooden desk, its camera facing out" width={1600} height={1200} loading="lazy" />
          </div>
        </li>

        <li className="story-ces">
          <div className="story-text">
            <time dateTime="2026-01">January 2026</time>
            <h3>CES, Las Vegas</h3>
            <p>
              The work went to the biggest technology show in the world. InCabin lists Prahaas as the youngest
              exhibitor at CES.
            </p>
            <a href={LINKS.incabinProfile}>See the InCabin profile</a>
          </div>
        </li>

        <li>
          <div className="story-text">
            <time dateTime="2026-06">June 2026</time>
            <h3>InCabin USA</h3>
            <p>
              A technical talk to the engineers who build driver monitoring for carmakers. The argument: score the risk,
              not the behavior.
            </p>
            <a href={LINKS.incabinArticle}>Read the article</a>
          </div>
          <div className="story-media">
            <Talk />
          </div>
        </li>
      </ol>
    </section>
  );
}
