import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { brand } from "../content";
import { Needed } from "../needed";
import { Shell } from "../shell";

export const metadata: Metadata = { title: "Privacy", description: `What ${brand.name} collects through this website, why, and your choices.` };

// Describes what this website actually does. A lawyer must complete it before launch.
export default async function Page() {
  const { contact } = await getContent();
  return (
    <Shell title="Privacy" intro="What we collect, why we need it and how to have it removed.">
      <article className="block prose">
        <p>
          <Needed>DRAFT FOR LEGAL REVIEW BEFORE LAUNCH</Needed>
        </p>
        <h2>What we collect</h2>
        <p>We collect what you enter in a form: your name, email address, phone number, province or state, and your answers. Job applicants also send a CV. Agents who have an account give us their licence numbers.</p>
        <p>Please don&apos;t send medical details, Social Insurance or Social Security numbers, or bank details through this website.</p>
        <h2>How we use it</h2>
        <p>We use it to answer your request, connect you with an agent or consider your application. We don&apos;t sell it.</p>
        <h2>Who sees it</h2>
        <p>Our staff, and the agent who handles your request. Our hosting and email providers store and deliver it for us, and may do so outside your province, state or country.</p>
        <p>
          <Needed>LIST OF SERVICE PROVIDERS AND STORAGE LOCATIONS REQUIRED</Needed>
        </p>
        <h2>Agent profiles</h2>
        <p>Agents can choose to show their name, photo, introduction, languages and the places where they&apos;re licensed on this website. They can take this down at any time, which deletes the photo.</p>
        <h2>How long we keep it</h2>
        <p>
          <Needed>RETENTION PERIOD FOR REQUESTS AND CVS REQUIRED</Needed>
        </p>
        <h2>Cookies and spam protection</h2>
        <p>This website doesn&apos;t set advertising or analytics cookies. Agents and staff get one cookie that keeps them signed in. When you send a form or sign in, we keep a scrambled version of your internet address for about a day, to limit spam.</p>
        <h2>Your choices</h2>
        <p>
          You can ask for a copy of your details, a correction or a deletion. Contact {contact.privacyContact || <Needed>PRIVACY CONTACT REQUIRED</Needed>}. The
          law may require us to keep some records.
        </p>
      </article>
    </Shell>
  );
}
