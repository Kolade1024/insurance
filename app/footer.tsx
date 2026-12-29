import Link from "next/link";
import { NotchShape } from "./chrome";
import type { SiteContent } from "@/lib/content-fields";
import { brand, telHref, type NavGroup } from "./content";
import { Icon } from "./icons";
import { Mark } from "./logo";

export function Footer({ content, menu }: { content: SiteContent; menu: NavGroup[] }) {
  const { phone, email, address, registration } = content.contact;
  return (
    <footer className="foot">
      <div className="foot-top">
        <p className="foot-line">For the people who count on you</p>
        <div className="actions">
          <Link className="btn btn-gold" href="/quote">
            Get a quote <Icon name="arrowRight" />
          </Link>
          <Link className="btn btn-line" href="/find-an-agent">
            Find an agent
          </Link>
        </div>
      </div>

      <div className="foot-links">
        {menu.map((group) => (
          <nav key={group.label} aria-label={`${group.label}, footer`}>
            <h2>{group.label}</h2>
            <ul>
              {group.items.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2>Talk to us</h2>
          <ul className="foot-contact">
            {phone && (
              <li>
                <a href={telHref(phone)}>{phone}</a>
              </li>
            )}
            {email && (
              <li>
                <a href={`mailto:${email}`}>{email}</a>
              </li>
            )}
            {address && <li>{address}</li>}
            <li>
              <Link href="/contact">Send us a message</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="foot-legal">
        <div>
          <p>
            {brand.name} is a trading name of {brand.legalName} {registration}
          </p>
          <p>
            This website gives general information. It isn&apos;t advice or an offer of insurance. What&apos;s available
            depends on where you live and on the insurer&apos;s approval.
          </p>
        </div>
        <p className="foot-small">
          {content.licences.length > 0 && <Link href="/licences">Licences</Link>}
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/login">Agent sign in</Link>
        </p>
      </div>

      <a className="foot-notch" href="#" aria-label="Back to top">
        <NotchShape />
        <span>
          <Mark />
          {brand.name}
        </span>
      </a>
    </footer>
  );
}
