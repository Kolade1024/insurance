import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { brand } from "../content";
import { Clauses } from "../needed";
import { Shell } from "../shell";

export const metadata: Metadata = { title: "Privacy", description: `What ${brand.name} collects through this website, why, and your choices.` };

/** Admins edit the wording under Website text. The starting text is in app/legal.ts. */
export default async function Page() {
  const { privacy, contact } = await getContent();
  return (
    <Shell title="Privacy" intro={privacy.intro}>
      <article className="block prose">
        <Clauses items={privacy.clauses} />
        {contact.privacyContact && (
          <section>
            <h2>Privacy contact</h2>
            <p>{contact.privacyContact}</p>
          </section>
        )}
      </article>
    </Shell>
  );
}
