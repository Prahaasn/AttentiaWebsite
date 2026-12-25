"use client";

import { useEffect, useRef, useState } from "react";

// Two eyes in a rear-view mirror. Scrolling moves the driver from the road, to a phone, to nodding off.

const STATES = [
  {
    title: "Eyes on the road",
    body: "It stays quiet. On most drives you should forget it's there.",
    status: "Watching the road",
  },
  {
    title: "Eyes on a phone",
    body: "It follows where your head and eyes point, and whether there's a phone in your hand. When they drop and stay down, it speaks up.",
    status: "Looking down",
  },
  {
    title: "Eyes closing",
    body: "Long, slow blinks come before sleep. It watches your eyelids for them, in daylight or in the dark.",
    status: "Eyes closing",
  },
];

// gaze x, gaze y, lid openness, brow drop
const POSES = [
  [0, -0.05, 1, 0],
  [0.34, 0.95, 0.62, 0.35],
  [0.02, 0.35, 0.2, 0.75],
];

const W = 250; // eye width
const topLid = (open: number) => {
  // The upper lid falls to meet the lower one as the eye closes.
  const y = -92 * open + 40 * (1 - open);
  return `M0 10 C ${W * 0.2} ${y * 1.05} ${W * 0.66} ${y * 1.16} ${W} -6`;
};
const eyeShape = (open: number) => `${topLid(open)} C ${W * 0.8} ${46} ${W * 0.3} ${56} 0 10 Z`;

export function Mirror() {
  const root = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = root.current!;
    const s = svg.current!;
    const q = <T extends Element>(sel: string) => Array.from(s.querySelectorAll<T>(sel));
    const shapes = q<SVGPathElement>("[data-eye]");
    const lids = q<SVGPathElement>("[data-lid]");
    const creases = q<SVGPathElement>("[data-crease]");
    const irises = q<SVGGElement>("[data-iris]");
    const brows = q<SVGGElement>("[data-brow]");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    const cur = [...POSES[0]];
    let raf = 0;
    let prev = performance.now();
    let blink = 0;
    let nextBlink = 2;
    let clock = 0;
    let index = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      const box = section.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;

      const progress = -box.top / Math.max(1, box.height - innerHeight);
      const i = Math.max(0, Math.min(2, Math.floor(progress * 3)));
      if (i !== index) {
        index = i;
        setActive(i);
      }

      clock += dt;
      const pose = POSES[i];
      const k = still.matches ? 1 : 1 - Math.exp(-dt * (i === 2 ? 2.4 : 7));
      for (let n = 0; n < 4; n++) cur[n] += (pose[n] - cur[n]) * k;

      let open = cur[2];
      let gx = cur[0];
      const gy = cur[1];
      if (!still.matches) {
        if (i === 2) {
          // Drifting off, catching it, drifting off again.
          open += 0.2 * Math.sin(clock * 1.15) + 0.06 * Math.sin(clock * 3.1);
        } else {
          nextBlink -= dt;
          if (nextBlink < 0) {
            blink = 1;
            nextBlink = 2.4 + Math.random() * 2.6;
          }
          blink = Math.max(0, blink - dt * 5.5);
          open *= 1 - Math.sin(blink * Math.PI) * 0.96;
        }
        if (i === 0) gx += 0.16 * Math.sign(Math.sin(clock * 0.9)) * Math.min(1, Math.abs(Math.sin(clock * 0.9)) * 6);
        if (i === 1) gx += 0.05 * Math.sin(clock * 5) * (Math.sin(clock * 0.8) > 0 ? 1 : 0);
      }
      open = Math.max(0.02, Math.min(1.02, open));

      const shape = eyeShape(open);
      const top = topLid(open);
      shapes.forEach((e) => e.setAttribute("d", shape));
      lids.forEach((e) => e.setAttribute("d", top));
      creases.forEach((e) => e.setAttribute("d", topLid(Math.min(1.12, open * 0.62 + 0.52))));
      irises.forEach((e, n) => e.setAttribute("transform", `translate(${W / 2 + (n ? -gx : gx) * 40} ${-14 + gy * 30})`));
      brows.forEach((e) => e.setAttribute("transform", `translate(0 ${cur[3] * 22})`));
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section ref={root} className="mirror" id="how" aria-label="What Attentia watches for">
      <div className="mirror-stage" data-active={active}>
        <div className="mirror-glass" aria-hidden="true">
          <svg ref={svg} viewBox="0 0 1000 340">
            <defs>
              <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#2a3266" />
                <stop offset=".55" stopColor="#5b417f" />
                <stop offset="1" stopColor="#c5647c" />
              </linearGradient>
              <radialGradient id="iris" cx=".5" cy=".62" r=".6">
                <stop offset="0" stopColor="#ffb36b" />
                <stop offset=".55" stopColor="#a5562f" />
                <stop offset="1" stopColor="#3a1a1d" />
              </radialGradient>
              <linearGradient id="white" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#b9aeca" />
                <stop offset=".45" stopColor="#fbf4f1" />
                <stop offset="1" stopColor="#f3dcd6" />
              </linearGradient>
              <clipPath id="eye">
                <path data-eye d={eyeShape(1)} />
              </clipPath>
            </defs>
            <rect width="1000" height="340" fill="url(#glass)" />
            {[0, 1].map((n) => (
              <g key={n} transform={n ? "translate(850 190) scale(-1 1)" : "translate(150 190)"}>
                <g data-brow>
                  <path
                    d="M-22 -92 C 40 -146 150 -158 262 -116 C 266 -106 262 -96 254 -92 C 160 -126 60 -124 -18 -80 Z"
                    fill="#17122b"
                  />
                </g>
                <path data-crease fill="none" stroke="#17122b" strokeOpacity=".45" strokeWidth="4" strokeLinecap="round" />
                <path data-eye d={eyeShape(1)} fill="url(#white)" />
                <g clipPath="url(#eye)">
                  <g data-iris transform={`translate(${W / 2} -14)`}>
                    <circle r="47" fill="url(#iris)" />
                    <circle r="47" fill="none" stroke="#1d0f16" strokeWidth="5" />
                    <circle r="20" fill="#0d0a14" />
                    <ellipse cx={n ? 15 : -15} cy="-17" rx="10" ry="8" fill="#fff" opacity=".92" />
                  </g>
                </g>
                <path data-lid d={topLid(1)} fill="none" stroke="#17122b" strokeWidth="13" strokeLinecap="round" />
              </g>
            ))}
          </svg>
          <p>{STATES[active].status}</p>
        </div>
        <ol className="mirror-steps">
          {STATES.map((s, i) => (
            <li key={s.title} aria-current={i === active || undefined}>
              <h2>{s.title}</h2>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
