"use client";

import { useState, type ComponentProps } from "react";
import type { PublicAgent } from "@/lib/profiles";
import { AgentCard } from "../agent-card";
import { EnquiryForm } from "../forms";
import { Select } from "../pickers";

/** The agents clients can ask for, and the form. Pressing a card chooses that agent in the form. */
export function AgentRequest({ agents, products, ...form }: { agents: PublicAgent[]; products: { slug: string; name: string }[] } & Omit<ComponentProps<typeof EnquiryForm>, "kind" | "choice">) {
  const [agent, setAgent] = useState("");
  const [region, setRegion] = useState("");
  const regions = [...new Set(agents.flatMap((a) => a.places.map((p) => p.region)))].sort();
  const listed = region ? agents.filter((a) => a.places.some((p) => p.region === region)) : agents;

  return (
    <>
      {agents.length > 0 && (
        <section className="block" id="agents">
          <h2>Our agents</h2>
          <p>Ask for someone by name, or let us find an agent for you.</p>
          {regions.length > 1 && (
            <div className="field agents-filter">
              <label htmlFor="agents-region">Licensed in</label>
              <Select id="agents-region" value={region} onChange={setRegion} options={[{ value: "", label: "Anywhere" }, ...regions.map((r) => ({ value: r, label: r }))]} />
            </div>
          )}
          <ul className="agents">
            {listed.map((a) => (
              <li key={a.id}>
                <AgentCard agent={a} products={products} places={a.places}>
                  <button
                    type="button"
                    className="btn btn-ink"
                    onClick={() => {
                      setAgent(String(a.id));
                      document.getElementById("request")?.scrollIntoView();
                      document.getElementById("agent")?.focus({ preventScroll: true });
                    }}
                  >
                    Ask for {a.name.split(" ")[0]}
                  </button>
                </AgentCard>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="block" id="request" aria-label="Agent request">
        <EnquiryForm {...form} kind="agent-request" choice={{ agents, agent, setAgent }} />
      </section>
    </>
  );
}
