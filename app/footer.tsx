import Link from "next/link";
import { NotchShape } from "./chrome";
import { brand, nav, policies, telHref } from "./content";
import { Icon } from "./icons";

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot-top">
        <p className="foot-line">
          One life, every policy<i>.</i>
        </p>
        <div className="foot-actions">
          <Link className="btn btn-amber" href="/quote">
            Get a quote <Icon name="arrowRight" />
          </Link>
          <a className="btn btn-line" href={telHref(brand.phone)}>
            <Icon name="phone" /> {brand.phone}
          </a>
        </div>
      </div>

      <div className="foot-links">
        <nav aria-label="Policies" className="foot-policies">
          <h2>Insurance</h2>
          <ul>
            {policies.map((p) => (
              <li key={p.slug}>
                <Link href={`/insurance/${p.slug}`}>{p.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Company">
          <h2>Company</h2>
          <ul>
            {nav.slice(1).map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>Talk to us</h2>
          <ul>
            <li>
              <a href={`mailto:${brand.email}`}>{brand.email}</a>
            </li>
            <li>{brand.hours}</li>
          </ul>
        </div>
      </div>

      <div className="foot-legal">
        <p>
          {brand.name} is an independent insurance agency, not an insurance company. Prices shown are
          examples. Your price depends on your details and the carrier&apos;s approval.
        </p>
        <p>
          © {brand.name}
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </p>
      </div>

      <a className="foot-notch" href="#" aria-label="Back to top">
        <NotchShape />
        <span>
          <Icon name="shield" />
          {brand.name}
        </span>
      </a>
    </footer>
  );
}
