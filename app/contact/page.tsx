import type { Metadata } from "next";
import { brand, telHref } from "../content";
import { EnquiryForm } from "../forms";
import { Needed } from "../needed";
import { Shell } from "../shell";

export const metadata: Metadata = {
  title: "Contact",
  description: `Send ${brand.name} a message, or find our phone number, email and office hours.`,
};

export default function Page() {
  return (
    <Shell current="/contact" title="Contact us" intro="Ask a question, follow up on a request or tell us how we could do better.">
      <section className="block" aria-label="Contact details">
        <dl className="covers details">
          <div>
            <dt>Phone</dt>
            <dd>{brand.phone ? <a href={telHref(brand.phone)}>{brand.phone}</a> : <Needed>PHONE NUMBER REQUIRED</Needed>}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{brand.email ? <a href={`mailto:${brand.email}`}>{brand.email}</a> : <Needed>EMAIL REQUIRED</Needed>}</dd>
          </div>
          <div>
            <dt>Office</dt>
            <dd>{brand.address ?? <Needed>OFFICE ADDRESS REQUIRED</Needed>}</dd>
          </div>
          <div>
            <dt>Hours</dt>
            <dd>{brand.hours ?? <Needed>OPENING HOURS REQUIRED</Needed>}</dd>
          </div>
        </dl>
      </section>
      <section className="block" aria-label="Send a message">
        <EnquiryForm
          kind="contact"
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
