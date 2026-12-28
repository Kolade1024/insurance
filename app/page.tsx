import Link from "next/link";
import { getContent } from "@/lib/content";
import { Icon, type IconName } from "./icons";
import { Questions, Shell, Steps } from "./shell";

const solutions: { title: string; text: string; icon: IconName; slugs: string[] }[] = [
  { title: "Protect your family", text: "Money for the people who rely on you, if you're no longer there to provide it.", icon: "heart", slugs: ["term-life", "whole-life", "universal-life"] },
  { title: "Protect your income", text: "Help with the bills when illness or injury keeps you from working.", icon: "umbrella", slugs: ["disability", "critical-illness", "health"] },
  { title: "Plan for final expenses", text: "A smaller policy that keeps funeral costs from falling to your family.", icon: "leaf", slugs: ["final-expense"] },
];

const steps = [
  { title: "Tell us what matters", text: "Share a few details about who you want to protect. No medical history needed." },
  { title: "Talk it through", text: "An agent licensed where you live contacts you, asks questions and explains your options." },
  { title: "Decide in your own time", text: "Take the information away and think. You choose whether to apply." },
];

export default async function Page() {
  const content = await getContent();
  const shown = solutions
    .map((s) => ({ ...s, products: s.slugs.flatMap((slug) => content.products.filter((p) => p.slug === slug)) }))
    .filter((s) => s.products.length);
  return (
    <Shell
      look="home"
      current="/"
      title={content.pages.home.title}
      intro={content.pages.home.intro}
      action={
        <>
          <Link className="btn btn-gold" href="/quote">
            Get a quote <Icon name="arrowRight" />
          </Link>
          <Link className="btn btn-line" href="/become-an-agent">
            Become an agent
          </Link>
        </>
      }
    >
      <section className="block statement">
        <p>
          Insurance is easy to put off and hard to compare. We&apos;d like to change that, with{" "}
          <em>clear answers first and paperwork second</em>.
        </p>
        <Link className="btn btn-ink" href="/about">
          About Everora Life
        </Link>
      </section>

      <section className="block">
        <h2>What would you like to protect?</h2>
        <ul className="solutions">
          {shown.map((s) => (
            <li key={s.title}>
              <Icon name={s.icon} />
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <ul>
                {s.products.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/insurance/${p.slug}`}>
                      {p.name}
                      <Icon name="arrowRight" />
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section className="block split">
        <h2>How it works</h2>
        <Steps items={steps} />
      </section>

      <section className="block">
        <div className="invite">
          <h2>Build a career helping families plan ahead</h2>
          <div>
            <p>New to insurance or already licensed, we&apos;d like to hear from you. See what the work involves and tell us about yourself.</p>
            <div className="actions">
              <Link className="btn btn-gold" href="/become-an-agent">
                Become an agent
              </Link>
              <Link className="btn btn-line" href="/careers">
                See open roles
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="block split" id="questions">
        <h2>Common questions</h2>
        <Questions items={content.questions} />
      </section>
    </Shell>
  );
}
