"use client";

import { useState } from "react";

export function Talk() {
  const [playing, setPlaying] = useState(false);
  if (playing)
    return (
      <iframe
        className="talk"
        src="https://www.youtube-nocookie.com/embed/yCsFlZXkuag?autoplay=1&rel=0"
        title="Beyond Driver Monitoring: AI-Powered Driver Risk Assessment, InCabin USA 2026"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );
  return (
    <button type="button" className="talk" onClick={() => setPlaying(true)}>
      <img src="/images/incabin-talk.webp" alt="Title slide: Adaptive Driver Risk Assessment Using In-Cabin Vision and Vehicle Motion Signals, by Prahaas Nukala" width={1280} height={720} loading="lazy" />
      <span>Play the talk</span>
    </button>
  );
}
