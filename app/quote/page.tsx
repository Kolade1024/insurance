import type { Metadata } from "next";
import { Suspense } from "react";
import { QuoteForm } from "../forms";
import { Shell } from "../shell";

export const metadata: Metadata = {
  title: "Get a quote",
  description: "Tell us what you'd like to protect and how to reach you. It doesn't commit you to anything.",
};

export default function Page() {
  return (
    <Shell current="/quote" title="Get a quote" intro="Tell us what you'd like to protect and how to reach you. It doesn't commit you to anything.">
      <section className="block" aria-label="Quote request">
        <Suspense fallback={<div className="form-wait" />}>
          <QuoteForm />
        </Suspense>
      </section>
    </Shell>
  );
}
