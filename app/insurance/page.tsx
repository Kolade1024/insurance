import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "../icons";
import { products } from "../products";
import { Shell } from "../shell";

export const metadata: Metadata = {
  title: "Insurance products",
  description: "Term, whole and universal life, critical illness, disability, health and final expense insurance, in plain language.",
};

export default function Page() {
  return (
    <Shell
      look="film"
      current="/insurance"
      title="Find the cover that fits"
      intro="Each page explains what a policy is for, what it leaves out and what affects the price."
    >
      <section className="block" aria-label="Products">
        <ul className="products">
          {products.map((p) => (
            <li key={p.slug}>
              <Link href={`/insurance/${p.slug}`}>
                <Icon name={p.icon} />
                <h2>{p.name}</h2>
                <p>{p.line}</p>
              </Link>
            </li>
          ))}
          <li>
            <Link href="/find-an-agent" className="products-help">
              <Icon name="help" />
              <h2>Not sure?</h2>
              <p>Ask an agent to talk it through with you</p>
            </Link>
          </li>
        </ul>
      </section>
    </Shell>
  );
}
