import type { Metadata } from "next";
import { Suspense } from "react";
import { QuoteForm } from "../forms";
import { Shell } from "../shell";

export const metadata: Metadata = {
  title: "Get a quote",
  description: "Choose your policies and a licensed agent will compare carriers for you.",
};

export default function Page() {
  return (
    <Shell
      compact
      scene="weekends"
      title="Get a quote"
      intro="Choose your policies and tell us where to reach you. An agent does the comparing."
    >
      <section className="block" aria-label="Quote request">
        <Suspense fallback={<div className="quote-wait" />}>
          <QuoteForm />
        </Suspense>
      </section>
    </Shell>
  );
}
