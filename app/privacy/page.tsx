import type { Metadata } from "next";
import { brand } from "../content";
import { Shell } from "../shell";

export const metadata: Metadata = { title: "Privacy" };

// Starter text. It describes what this template does, not your business. Have a lawyer complete it.
export default function Page() {
  return (
    <Shell compact scene="home" title="Privacy" intro="What we collect, why we need it, and how to have it removed.">
      <article className="block prose">
        <h2>What we collect</h2>
        <p>When you ask for a quote or report a claim, we collect what you type into the form: your name, phone number, email address, ZIP code, the policies you chose and any notes.</p>
        <h2>How we use it</h2>
        <p>We use it to prepare your quote, to open your claim, and to contact you about either one.</p>
        <h2>Who sees it</h2>
        <p>Your agent, and the carriers asked to price your policies or handle your claim. We don&apos;t sell your details.</p>
        <h2>Cookies</h2>
        <p>This site doesn&apos;t set advertising or analytics cookies.</p>
        <h2>Your choices</h2>
        <p>Ask for a copy of your details, a correction or a deletion at <a href={`mailto:${brand.email}`}>{brand.email}</a>. Insurance law may require us to keep some records for a set time.</p>
      </article>
    </Shell>
  );
}
