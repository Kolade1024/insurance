import type { Metadata } from "next";
import { Suspense } from "react";
import { getContent, liveOptions } from "@/lib/content";
import { QuoteForm } from "../forms";
import { Shell } from "../shell";

export const metadata: Metadata = {
  title: "Get a quote",
  description: "Tell us what you'd like to protect and how to reach you. It doesn't commit you to anything.",
};

export default async function Page() {
  const content = await getContent();
  return (
    <Shell current="/quote" title={content.pages.quote.title} intro={content.pages.quote.intro}>
      <section className="block" aria-label="Quote request">
        <Suspense fallback={<div className="form-wait" />}>
          <QuoteForm live={liveOptions(content)} phone={content.contact.phone} />
        </Suspense>
      </section>
    </Shell>
  );
}
