import type { Metadata } from "next";
import { EnquiryForm } from "../forms";
import { Shell } from "../shell";

export const metadata: Metadata = {
  title: "Find an agent",
  description: "Tell us where you live and what you need, and we'll look for an agent licensed in your province or state.",
};

export default function Page() {
  return (
    <Shell
      current="/find-an-agent"
      title="Find an agent"
      intro="Agents can only advise where they're licensed. Tell us where you live and we'll look for the right person."
    >
      <section className="block" aria-label="Agent request">
        <EnquiryForm
          kind="agent-request"
          aboutTitle="What do you need?"
          next={[
            { title: "We check your area", text: "We look for an agent licensed in your province or state." },
            { title: "You hear from us", text: "We introduce the agent and share their licence number." },
            { title: "You decide", text: "Check the licence yourself, ask questions and take your time." },
          ]}
        />
      </section>
    </Shell>
  );
}
