import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { brand, telHref } from "../content";
import { EnquiryForm } from "../forms";
import { Shell } from "../shell";

export const metadata: Metadata = {
  title: "Contact",
  description: `Send ${brand.name} a message, ask a question or follow up on a request.`,
};

export default async function Page() {
  const content = await getContent();
  const { phone, email, address, hours } = content.contact;
  const details = [
    ["Phone", phone && <a href={telHref(phone)}>{phone}</a>] as const,
    ["Email", email && <a href={`mailto:${email}`}>{email}</a>] as const,
    ["Office", address] as const,
    ["Hours", hours] as const,
  ].filter(([, value]) => value);
  return (
    <Shell current="/contact" title={content.pages.contact.title} intro={content.pages.contact.intro}>
      {details.length > 0 && (
        <section className="block" aria-label="Contact details">
          <dl className="covers details">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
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
