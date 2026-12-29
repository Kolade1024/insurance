import type { Metadata } from "next";
import Link from "next/link";
import { publicAgents } from "@/lib/agents";
import { getContent } from "@/lib/content";
import { brand } from "../content";
import { Icon } from "../icons";
import { Paragraphs } from "../needed";
import { Shell } from "../shell";

export const metadata: Metadata = {
  title: "About us",
  description: `Who ${brand.name} is, how we work and what you can expect from us.`,
};

const promises = [
  { title: "Plain language", text: "We explain what a policy does, what it leaves out and what it costs before you decide." },
  { title: "No pressure", text: "Asking a question or requesting a quote doesn't commit you to anything." },
  { title: "Licensed where you live", text: "Only an agent licensed in your province or state should advise you. Ask us for the licence number." },
  { title: "Care with your details", text: "We ask only for what we need, and never for medical or bank details through this website." },
];

export default async function Page() {
  const [content, agents] = await Promise.all([getContent(), publicAgents()]);
  return (
    <Shell
      look="film"
      current="/about"
      title={content.pages.about.title}
      intro={content.pages.about.intro}
    >
      <section className="block statement">
        <p>
          Most of us buy insurance for someone else. <em>We start by asking who that is</em>, then work back to the cover that
          makes sense.
        </p>
      </section>
      <section className="block split">
        <h2>What you can expect</h2>
        <dl className="covers">
          {promises.map((p) => (
            <div key={p.title}>
              <dt>{p.title}</dt>
              <dd>{p.text}</dd>
            </div>
          ))}
        </dl>
      </section>
      {content.company.story && (
        <section className="block split">
          <h2>Our story</h2>
          <div className="stack">
            <Paragraphs text={content.company.story} />
          </div>
        </section>
      )}
      {content.company.team && (
        <section className="block split">
          <h2>Our team</h2>
          <div className="stack">
            <Paragraphs text={content.company.team} />
          </div>
        </section>
      )}
      {agents.length > 0 && (
        <section className="block split">
          <h2>Our agents</h2>
          <div className="stack">
            <p>Read about the agents you can ask for, the languages they speak and where they&apos;re licensed.</p>
            <Link className="btn btn-ink" href="/find-an-agent">
              Meet our agents <Icon name="arrowRight" />
            </Link>
          </div>
        </section>
      )}
      <section className="block split">
        <h2>Check who you&apos;re dealing with</h2>
        <div className="stack">
          <p>
            {brand.name} is a trading name of {brand.legalName}{" "}
            {content.licences.length > 0
              ? "Our licence details are listed by province and state, with a link to check them yourself."
              : "Before you buy, ask your agent for their licence number and look it up with your province or state regulator."}
          </p>
          {content.licences.length > 0 && (
            <Link className="btn btn-ink" href="/licences">
              Licences &amp; registration <Icon name="arrowRight" />
            </Link>
          )}
        </div>
      </section>
    </Shell>
  );
}
