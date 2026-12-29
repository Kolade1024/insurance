import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { brand } from "../content";
import { Clauses } from "../needed";
import { Shell } from "../shell";

export const metadata: Metadata = { title: "Terms", description: `The terms for using the ${brand.name} website.` };

/** Admins edit the wording under Website text. The starting text is in app/legal.ts. */
export default async function Page() {
  const { terms } = await getContent();
  return (
    <Shell title="Terms" intro={terms.intro}>
      <article className="block prose">
        <Clauses items={terms.clauses} />
      </article>
    </Shell>
  );
}
