"use client";

import { useState } from "react";
import { incidents } from "./claims-content";
import { ClaimForm } from "./forms";
import { Icon } from "./icons";

export function ClaimGuide() {
  const [id, setId] = useState(incidents[0].id);
  const incident = incidents.find((i) => i.id === id)!;
  return (
    <>
      <section className="block">
        <h2>What happened?</h2>
        <div className="incident-tabs">
          {incidents.map((i) => (
            <button key={i.id} type="button" aria-pressed={i.id === id} onClick={() => setId(i.id)}>
              <Icon name={i.icon} />
              {i.label}
            </button>
          ))}
        </div>
        <div className="incident" aria-live="polite">
          <ol>
            {incident.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div>
            <h3>Keep hold of</h3>
            <ul>
              {incident.keep.map((item) => (
                <li key={item}>
                  <Icon name="check" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="block split" id="report">
        <div>
          <h2>Report it to us</h2>
          <p>We open the claim with your carrier and stay on it until it&apos;s settled.</p>
        </div>
        <ClaimForm incident={id} onIncident={setId} />
      </section>
    </>
  );
}
