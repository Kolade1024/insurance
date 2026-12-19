"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { discounts, policies, priceOf } from "./content";
import { Icon } from "./icons";

type Policy = (typeof policies)[number];

export function BundleTotal({ chosen, children }: { chosen: Policy[]; children: ReactNode }) {
  const { total, bundled, saving, percent } = priceOf(chosen);
  const next = discounts.findLast((d) => d.policies > chosen.length);
  const short = next ? next.policies - chosen.length : 0;
  return (
    <div className="total">
      <p aria-live="polite">
        <span className="total-count">
          {chosen.length === 0 ? "No policies yet" : chosen.length === 1 ? "1 policy" : `${chosen.length} policies`}
        </span>
        <span className="total-price">
          ${bundled}
          <small>/mo</small>
          {saving > 0 && (
            <s>
              <span className="sr-only">instead of </span>${total}
            </s>
          )}
        </span>
        <span className="total-hint">
          {saving > 0 && `${percent}% off saves you $${saving} a month. `}
          {next && `Add ${short}${chosen.length ? " more" : " policies"} for ${next.off * 100}% off.`}
        </span>
      </p>
      {children}
    </div>
  );
}

export function BundleBuilder() {
  const [slugs, setSlugs] = useState(["home", "auto"]);
  const chosen = policies.filter((p) => slugs.includes(p.slug));
  return (
    <div className="builder">
      <ul>
        {policies.map((p) => {
          const on = slugs.includes(p.slug);
          return (
            <li key={p.slug} data-on={on}>
              <span className="builder-icon">
                <Icon name={p.icon} />
              </span>
              <Link href={`/insurance/${p.slug}`}>
                <b>{p.label}</b>
                <span>{p.line}</span>
              </Link>
              <span className="builder-price">
                ${p.price}
                <small>/mo</small>
              </span>
              <button
                type="button"
                aria-pressed={on}
                aria-label={`${p.label} in my bundle`}
                onClick={() => setSlugs((now) => (on ? now.filter((s) => s !== p.slug) : [...now, p.slug]))}
              >
                <Icon name={on ? "check" : "plus"} />
              </button>
            </li>
          );
        })}
      </ul>
      <aside>
        <BundleTotal chosen={chosen}>
          <Link className="btn btn-amber" href={chosen.length ? `/quote?policies=${chosen.map((p) => p.slug).join(",")}` : "/quote"}>
            Quote this bundle <Icon name="arrowRight" />
          </Link>
          <p className="total-note">Example prices. Yours depend on your details.</p>
        </BundleTotal>
      </aside>
    </div>
  );
}
