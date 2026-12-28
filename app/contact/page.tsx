import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { brand, telHref } from "../content";
import { EnquiryForm } from "../forms";
import { Needed } from "../needed";
import { Shell } from "../shell";

export const metadata: Metadata = {
  title: "Contact",
  description: `Send ${brand.name} a message, or find our phone number, email and office hours.`,
};

export default async function Page() {
  const content = await getContent();
  const { phone, email, address, hours } = content.contact;
  return (
    <Shell current="/contact" title={content.pages.contact.title} intro={content.pages.contact.intro}>
      <section className="block" aria-label="Contact details">
        <dl className="covers details">
          <div>
            <dt>Phone</dt>
            <dd>{phone ? <a href={telHref(phone)}>{phone}</a> : <Needed>PHONE NUMBER REQUIRED</Needed>}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{email ? <a href={`mailto:${email}`}>{email}</a> : <Needed>EMAIL REQUIRED</Needed>}</dd>
          </div>
          <div>
            <dt>Office</dt>
            <dd>{address || <Needed>OFFICE ADDRESS REQUIRED</Needed>}</dd>
          </div>
          <div>
            <dt>Hours</dt>
            <dd>{hours || <Needed>OPENING HOURS REQUIRED</Needed>}</dd>
          </div>
        </dl>
      </section>
      <section className="block" aria-label="Send a message">
        <EnquiryForm
          kind="contact"
          phone={phone}
          aboutTitle="Send a message"
          next={[
            { title: "You get a reference", text: "Keep it in case you need to follow up." },
            { title: "We read it", text: "Your message goes to the right person." },
            { title: "We reply", text: "By email, or by phone if you leave a number." },
          ]}
        />
      </section>
    </Shell>
  );
}
