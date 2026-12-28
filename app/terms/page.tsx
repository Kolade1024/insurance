import type { Metadata } from "next";
import { brand } from "../content";
import { Needed } from "../needed";
import { Shell } from "../shell";

export const metadata: Metadata = { title: "Terms", description: `The terms for using the ${brand.name} website.` };

// Starter text. A lawyer must complete it before launch.
export default function Page() {
  return (
    <Shell title="Terms" intro="In short: this website gives you information. Only a policy issued by an insurer gives you cover.">
      <article className="block prose">
        <p>
          <Needed>DRAFT FOR LEGAL REVIEW BEFORE LAUNCH</Needed>
        </p>
        <h2>Who we are</h2>
        <p>
          {brand.name} is a trading name of {brand.legalName} <Needed>LICENCE STATUS AND REGISTERED ADDRESS REQUIRED</Needed>
        </p>
        <h2>Information, not advice</h2>
        <p>Pages here describe insurance in general terms. They aren&apos;t financial, legal, tax or medical advice, and they don&apos;t take your situation into account.</p>
        <h2>When cover starts</h2>
        <p>Sending a form doesn&apos;t start, change or cancel any policy. Cover begins only when an insurer accepts your application and confirms it in writing.</p>
        <h2>What your policy says</h2>
        <p>If anything here differs from your policy, your policy is what counts.</p>
        <h2>Where we can help</h2>
        <p>Products and services are available only where we and our agents are licensed.</p>
        <h2>Governing law</h2>
        <p>
          <Needed>GOVERNING PROVINCE OR STATE REQUIRED</Needed>
        </p>
      </article>
    </Shell>
  );
}
