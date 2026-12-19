import type { Metadata } from "next";
import { brand } from "../content";
import { Shell } from "../shell";

export const metadata: Metadata = { title: "Terms" };

// Starter text. Have a lawyer complete it before launch.
export default function Page() {
  return (
    <Shell compact scene="home" title="Terms" intro="The short version: this site gives you information. Only a signed policy gives you cover.">
      <article className="block prose">
        <h2>Who we are</h2>
        <p>{brand.name} is an independent insurance agency. We arrange policies. The carrier named on your policy provides the cover and pays the claims.</p>
        <h2>Prices on this site</h2>
        <p>Prices and discounts shown here are examples, not offers. Your price depends on your details and the carrier&apos;s approval.</p>
        <h2>When cover starts</h2>
        <p>Asking for a quote doesn&apos;t start, change or cancel any policy. Cover begins on the date the carrier confirms in writing.</p>
        <h2>What the policy says</h2>
        <p>Pages here describe policies in general terms. If they differ from your policy, your policy is what counts.</p>
        <h2>Reporting a claim</h2>
        <p>Sending the claim form tells us what happened. Your claim is open once the carrier confirms it and gives you a claim number.</p>
      </article>
    </Shell>
  );
}
