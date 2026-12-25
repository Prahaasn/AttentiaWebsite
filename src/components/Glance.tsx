"use client";

import { useState } from "react";

const GLANCE = 2; // seconds
const FEET_SHOWN = 300;

export function Glance() {
  const [mph, setMph] = useState(65);
  const feet = Math.round(mph * (5280 / 3600) * GLANCE);

  return (
    <section className="glance">
      <div className="glance-copy">
        <h2>The same glance is not always the same risk.</h2>
        <p>
          Look down for two seconds in a parked car and nothing happens. Do it on a highway and you cross most of a
          football field. Attentia weighs what the camera sees against how the car is moving, so it can stay quiet when
          it doesn&rsquo;t matter and speak up when it does.
        </p>
      </div>
      <div className="glance-road" style={{ "--blind": `${(feet / FEET_SHOWN) * 100}%` } as React.CSSProperties} aria-hidden="true">
        <span className="glance-blind" />
        <span className="glance-car" />
      </div>
      <div className="glance-control">
        <label htmlFor="speed">Your speed</label>
        <input id="speed" type="range" min={0} max={80} step={5} value={mph} onChange={(e) => setMph(+e.target.value)} aria-valuetext={`${mph} miles per hour`} />
        <output htmlFor="speed">
          {mph === 0 ? "Parked. Nothing to miss." : `${feet} feet covered in a two-second glance at ${mph} mph.`}
        </output>
      </div>
    </section>
  );
}
