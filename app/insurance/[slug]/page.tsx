import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { policies, priceOf } from "../../content";
import { Icon } from "../../icons";
import { policyPages } from "../../policies";
import { Questions, Shell } from "../../shell";

export function generateStaticParams() {
  return policies.map(({ slug }) => ({ slug }));
}

async function load(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  const policy = policies.find((p) => p.slug === slug);
  if (!policy) notFound();
  return { policy, page: policyPages[policy.slug] };
}

export async function generateMetadata({ params }: PageProps<"/insurance/[slug]">): Promise<Metadata> {
  const { policy, page } = await load(params);
  return { title: `${policy.label} insurance`, description: page.intro };
}

export default async function Page({ params }: PageProps<"/insurance/[slug]">) {
  const { policy, page } = await load(params);
  const others = policies.filter((p) => p !== policy);
  return (
    <Shell
      scene={page.scene}
      current="/insurance"
      title={page.headline}
      intro={page.intro}
      action={
        <Link className="btn btn-amber" href={`/quote?policies=${policy.slug}`}>
          {policy.label} from ${policy.price}/mo <Icon name="arrowRight" />
        </Link>
      }
    >
      <section className="block split">
        <h2>What it pays for</h2>
        <dl className="covers">
          {page.covers.map((c) => (
            <div key={c.title}>
              <dt>{c.title}</dt>
              <dd>{c.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="block pair">
        <div>
          <h2>What it leaves out</h2>
          <ul>
            {page.excludes.map((item) => (
              <li key={item}>
                <Icon name="close" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>What sets your price</h2>
          <ul>
            {page.price.map((item) => (
              <li key={item}>
                <Icon name="check" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="block split">
        <h2>Questions we hear</h2>
        <Questions items={page.questions} />
      </section>

      <section className="block">
        <h2>Add a second policy, save {priceOf([policy, others[0]]).percent}%</h2>
        <ul className="others">
          {others.map((p) => (
            <li key={p.slug}>
              <Link href={`/insurance/${p.slug}`}>
                <Icon name={p.icon} />
                <b>{p.label}</b>
                <span>${p.price}/mo</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  );
}
