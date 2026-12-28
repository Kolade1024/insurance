import type { Metadata } from "next";
import { publicAgents } from "@/lib/agents";
import { getContent, liveOptions } from "@/lib/content";
import { Shell } from "../shell";
import { AgentRequest } from "./agents";

export const metadata: Metadata = {
  title: "Find an agent",
  description: "Tell us where you live and what you need, and we'll look for an agent licensed in your province or state.",
};

export default async function Page() {
  const [content, agents] = await Promise.all([getContent(), publicAgents()]);
  return (
    <Shell
      current="/find-an-agent"
      title={content.pages["find-an-agent"].title}
      intro={content.pages["find-an-agent"].intro}
    >
      <AgentRequest
        agents={agents}
        products={content.products.map(({ slug, name }) => ({ slug, name }))}
        live={liveOptions(content)}
        phone={content.contact.phone}
        aboutTitle="What do you need?"
        next={[
          { title: "We check your area", text: "We make sure your agent is licensed in your province or state." },
          { title: "You hear from us", text: "We introduce the agent and share their licence number." },
          { title: "You decide", text: "Check the licence yourself, ask questions and take your time." },
        ]}
      />
    </Shell>
  );
}
