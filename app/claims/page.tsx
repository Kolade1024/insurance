import type { Metadata } from "next";
import { ClaimGuide } from "../claim-guide";
import { carrierLines, claimQuestions, timeline } from "../claims-content";
import { brand, telHref } from "../content";
import { Icon } from "../icons";
import { Questions, Shell } from "../shell";

export const metadata: Metadata = {
  title: "Claims",
  description: "What to do first, how to report a claim, and how long each step takes.",
};

export default function Page() {
  return (
    <Shell
      scene="home"
      current="/claims"
      title="Start a claim"
      intro="If anyone is hurt or in danger, call 911 first. Then call us, or follow the steps below."
      action={
        <a className="btn btn-amber" href={telHref(brand.phone)}>
          <Icon name="phone" /> {brand.phone}
        </a>
      }
    >
      <ClaimGuide />

      <section className="block split">
        <div>
          <h2>How long it takes</h2>
          <p>Texas law sets these limits for most insurers. Big storms can extend them, and federal flood claims follow their own rules.</p>
        </div>
        <ol className="timeline">
          {timeline.map((t) => (
            <li key={t.when}>
              <b>{t.when}</b>
              <p>{t.what}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="block split">
        <div>
          <h2>After hours</h2>
          <p>Carriers take claims day and night. Find the name on your insurance card.</p>
        </div>
        <ul className="lines">
          {carrierLines.map((c) => (
            <li key={c.name}>
              <a href={telHref(c.phone)}>
                {c.name}
                <span>
                  {c.phone} <Icon name="phone" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="block split">
        <h2>Questions we hear</h2>
        <Questions items={claimQuestions} />
      </section>
    </Shell>
  );
}
