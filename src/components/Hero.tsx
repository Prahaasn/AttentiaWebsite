"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createRoad } from "./road";

const MPH = 60;
const FEET_PER_SECOND = 88; // 60 mph exactly
const METRES_PER_SECOND = 26.82;
const ALERT_AFTER = 2; // seconds
const REPLY = "omw, be there in ten";

type Phase = "driving" | "away" | "alert";

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const feet = useRef<HTMLSpanElement>(null);
  const reply = useRef<HTMLSpanElement>(null);
  const holding = useRef(false);
  const elapsed = useRef(0);
  const [phase, setPhase] = useState<Phase>("driving");
  const [last, setLast] = useState<number | null>(null);

  const start = useCallback(() => {
    if (holding.current) return;
    holding.current = true;
    elapsed.current = 0;
    setLast(null);
    setPhase("away");
  }, []);

  const stop = useCallback(() => {
    if (!holding.current) return;
    holding.current = false;
    setPhase("driving");
    setLast(elapsed.current);
  }, []);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const horizon = () => (window.innerWidth < 760 ? -0.13 : -0.115);
    const road = createRoad(el, horizon);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let prev = performance.now();
    let distance = 40;
    let look = 0;
    let car = 82;
    let brake = 0;
    let sinceBack = 9;
    let visible = true;
    let alerted = false;

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const onResize = () => road?.resize();
    window.addEventListener("resize", onResize);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      if (!visible && !holding.current) return;

      if (holding.current) {
        elapsed.current += dt;
        sinceBack = 0;
        const t = elapsed.current;
        car += (Math.max(13, 82 - t * 30) - car) * (1 - Math.exp(-dt * 3));
        brake += ((t > 0.7 ? 1 : 0) - brake) * (1 - Math.exp(-dt * 6));
        if (feet.current) feet.current.textContent = String(Math.round(t * FEET_PER_SECOND));
        if (reply.current) reply.current.textContent = REPLY.slice(0, Math.floor(t * 6));
        if (t >= ALERT_AFTER && !alerted) {
          alerted = true;
          setPhase("alert");
        }
      } else {
        alerted = false;
        sinceBack += dt;
        if (sinceBack > 1.6) {
          car += (82 - car) * (1 - Math.exp(-dt * 0.55));
          brake += (0 - brake) * (1 - Math.exp(-dt * 2));
        }
      }

      if (!still.matches) distance += METRES_PER_SECOND * dt;
      look += ((holding.current ? 1 : 0) - look) * (1 - Math.exp(-dt * 8));
      el.style.filter = look > 0.01 ? `blur(${(look * 15).toFixed(1)}px) brightness(${(1 - look * 0.42).toFixed(2)})` : "";
      el.style.transform = `translateY(${(-look * 13).toFixed(2)}%) scale(${(1 + look * 0.16).toFixed(3)})`;
      road?.draw({ distance, time: still.matches ? 0 : now / 1000, day: 0, carAhead: car, brake });
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      road?.dispose();
    };
  }, []);

  useEffect(() => {
    window.addEventListener("blur", stop);
    return () => window.removeEventListener("blur", stop);
  }, [stop]);

  const away = phase !== "driving";

  return (
    <section className="hero" data-phase={phase} data-seen={last !== null || undefined}>
      <canvas ref={canvas} className="hero-road" aria-hidden="true" />

      <div className="hero-copy">
        <h1>It notices when you look away.</h1>
        <p>Attentia is a small camera for your dashboard. If your eyes leave the road for too long, it tells you.</p>
      </div>

      <div className="hero-away" aria-hidden="true">
        <p>
          <span ref={feet}>0</span> feet
        </p>
        <p>driven without looking</p>
      </div>

      <div className="phone" aria-hidden="true">
        <p className="phone-name">Mom</p>
        <p className="bubble">Food&rsquo;s ready, where are you?</p>
        <p className="bubble mine">
          <span ref={reply} />
          <i />
        </p>
      </div>

      <div className="dash" aria-hidden="true">
        <svg viewBox="0 0 1600 220" preserveAspectRatio="none">
          <defs>
            <linearGradient id="dash" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#231c3a" />
              <stop offset=".12" stopColor="#120f22" />
              <stop offset="1" stopColor="#08070f" />
            </linearGradient>
          </defs>
          <path d="M0 92 C 260 40 520 26 800 26 S 1340 40 1600 92 V220 H0Z" fill="url(#dash)" />
        </svg>
        <div className="unit">
          <img src="/images/unit.webp" alt="" width={1100} height={701} />
          <span className="unit-light" />
          <span className="unit-says">Eyes up</span>
        </div>
      </div>

      <div className="hold">
        <button
          type="button"
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            start();
          }}
          onPointerUp={stop}
          onPointerCancel={stop}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              start();
            }
          }}
          onKeyUp={stop}
          onBlur={stop}
          onContextMenu={(e) => e.preventDefault()}
        >
          {away ? "Let go to look up" : "Hold to check your phone"}
        </button>
        <p role="status">{last !== null && !away ? verdict(last) : `You're doing ${MPH} mph.`}</p>
      </div>
    </section>
  );
}

function verdict(seconds: number) {
  if (seconds < 0.6) return "Barely a glance. Hold it as long as you'd need to read a text.";
  const ft = Math.round(seconds * FEET_PER_SECOND);
  return `${seconds.toFixed(1)} seconds at ${MPH} mph. You drove ${ft} feet without seeing any of it.`;
}
