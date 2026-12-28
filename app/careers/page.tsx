import type { Metadata } from "next";
import Link from "next/link";
import { getContent, liveOptions } from "@/lib/content";
import { brand } from "../content";
import { EnquiryForm } from "../forms";
import { Icon } from "../icons";
import { Needed } from "../needed";
import { Shell } from "../shell";

export const metadata: Metadata = {
  title: "Careers",
  description: `Open roles at ${brand.name}, and how to apply.`,
};

export default async function Page() {
  const content = await getContent();
  const { roles } = content.careers;
  return (
    <Shell
      look="film"
      current="/careers"
      title={content.pages.careers.title}
      intro={content.pages.careers.intro}
      action={
        <a className="btn btn-gold" href="#apply">
          Apply
        </a>
      }
    >
      <section className="block split">
        <h2>Open roles</h2>
        {roles.length ? (
          <ul className="roles">
            {roles.map((r) => (
              <li key={r.title}>
                <h3>{r.title}</h3>
                <span>
                  {r.location}, {r.type}
                </span>
                <p>{r.summary}</p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="stack">
            <p>
              <Needed>OPEN JOB ROLES REQUIRED</Needed>
            </p>
            <p>You can still send a general application below.</p>
          </div>
        )}
      </section>
      <section className="block split">
        <h2>Want to advise clients?</h2>
        <div className="stack">
          <p>Agents need an insurance licence. Read what&apos;s involved and register your interest on a separate page.</p>
          <Link className="btn btn-ink" href="/become-an-agent">
            Become an agent <Icon name="arrowRight" />
          </Link>
        </div>
      </section>
      <section className="block" id="apply" aria-label="Job application">
        <EnquiryForm
          kind="job-application"
          live={liveOptions(content)}
          phone={content.contact.phone}
          aboutTitle="Your application"
          next={[
            { title: "You get a reference", text: "We confirm by email that your application arrived." },
            { title: "We read it", text: "Only our hiring staff can open your CV." },
            { title: "We reply", text: "By email, with the next step either way." },
          ]}
        />
      </section>
    </Shell>
  );
}
