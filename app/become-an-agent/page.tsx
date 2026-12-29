import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { brand } from "../content";
import { EnquiryForm } from "../forms";
import Link from "next/link";
import { Paragraphs } from "../needed";
import { Questions, Shell, Steps } from "../shell";

export const metadata: Metadata = {
  title: "Become an agent",
  description: `What an insurance agent does, how licensing works in Canada and the United States, and how to join ${brand.name}.`,
};

const steps = [
  { title: "Talk to us", text: "Tell us about yourself. We'll explain the work, the costs and how agents are paid." },
  { title: "Take the course", text: "Most places require an approved course. In Canada, new life agents study for the Life Licence Qualification Program." },
  { title: "Pass the exam", text: "You sit the exam set by your province or state." },
  { title: "Get licensed", text: "You apply to the regulator, which usually includes a background check. You can't advise or sell until it's approved." },
];

const questions = [
  { q: "Do I need experience?", a: "Not to register your interest. You will need to pass the licensing exam and meet the regulator's requirements." },
  { q: "I'm already licensed. Can I join?", a: "Register your interest and tell us where you're licensed. Changing company may involve paperwork with the regulator and your current one." },
  { q: "How much will I earn?", a: "We don't publish earnings. Income depends on your work, your clients and the products you sell, and it isn't guaranteed. Ask us to explain how pay works before you commit." },
];

export default async function Page() {
  const content = await getContent();
  return (
    <Shell
      look="film"
      current="/become-an-agent"
      title={content.pages["become-an-agent"].title}
      intro={content.pages["become-an-agent"].intro}
      action={
        <a className="btn btn-gold" href="#interest">
          Register your interest
        </a>
      }
    >
      <section className="block split">
        <div>
          <h2>How to become an agent</h2>
          <p>Rules differ by province and state. Your regulator has the final word.</p>
        </div>
        <Steps items={steps} />
      </section>
      {content.careers.offer && (
        <section className="block split">
          <h2>What we offer</h2>
          <div className="stack">
            <Paragraphs text={content.careers.offer} />
          </div>
        </section>
      )}
      {content.careers.requirements && (
        <section className="block split">
          <h2>What you need to join</h2>
          <div className="stack">
            <Paragraphs text={content.careers.requirements} />
          </div>
        </section>
      )}
      <section className="block split">
        <h2>Common questions</h2>
        <Questions items={questions} />
      </section>
      <section className="block split">
        <h2>Already working with us?</h2>
        <div className="stack">
          <p>If you&apos;re licensed and have agreed to join, create your agent account. We check your licence before we approve it.</p>
          <Link className="btn btn-ink" href="/register">
            Create an agent account
          </Link>
        </div>
      </section>
      <section className="block" id="interest" aria-label="Register your interest">
        <EnquiryForm
          kind="agent-interest"
          phone={content.contact.phone}
          aboutTitle="Register your interest"
          next={[
            { title: "We get in touch", text: "We'll call or email to learn more about you." },
            { title: "You ask questions", text: "About training, licensing, costs and pay." },
            { title: "You decide", text: "Registering your interest doesn't commit you to anything." },
          ]}
        />
      </section>
    </Shell>
  );
}
