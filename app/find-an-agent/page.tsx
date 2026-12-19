import type { Metadata } from "next";
import { AgentFinder } from "../agent-finder";
import { Shell } from "../shell";

export const metadata: Metadata = {
  title: "Find an agent",
  description: "Search by ZIP code, city or language for a licensed agent in Texas.",
};

export default function Page() {
  return (
    <Shell
      scene="family"
      current="/find-an-agent"
      title="Find an agent near you"
      intro="One person who knows your policies, answers the phone, and compares carriers again when your price goes up."
    >
      <section className="block" aria-label="Agents in Texas">
        <AgentFinder />
      </section>
    </Shell>
  );
}
