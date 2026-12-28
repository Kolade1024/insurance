import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "../../icons";
import { Needed } from "../../needed";
import { products } from "../../products";
import { Questions, Shell } from "../../shell";

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

async function load(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  return products.find((p) => p.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/insurance/[slug]">): Promise<Metadata> {
  const product = await load(params);
  return { title: `${product.name} insurance`, description: product.intro };
}

export default async function Page({ params }: PageProps<"/insurance/[slug]">) {
  const product = await load(params);
  return (
    <Shell
      look="film"
      current={`/insurance/${product.slug}`}
      title={product.headline}
      intro={product.intro}
      action={
        <Link className="btn btn-gold" href={`/quote?product=${product.slug}`}>
          Ask about {product.name.toLowerCase()} <Icon name="arrowRight" />
        </Link>
      }
    >
      {!product.confirmed && (
        <p className="block notice">
          <Needed>{`CLIENT TO CONFIRM ${product.name.toUpperCase()} IS OFFERED IN CANADA, THE US OR BOTH`}</Needed>
        </p>
      )}

      <section className="block split">
        <h2>What it can help with</h2>
        <dl className="covers">
          {product.covers.map((c) => (
            <div key={c.title}>
              <dt>{c.title}</dt>
              <dd>{c.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="block pair">
        <div>
          <h2>What to watch for</h2>
          <ul>
            {product.limits.map((item) => (
              <li key={item}>
                <Icon name="close" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>What affects the price</h2>
          <ul>
            {product.price.map((item) => (
              <li key={item}>
                <Icon name="check" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="block split">
        <h2>Common questions</h2>
        <Questions items={product.questions} />
      </section>

      <section className="block">
        <h2>Other kinds of cover</h2>
        <ul className="others">
          {products
            .filter((p) => p !== product)
            .map((p) => (
              <li key={p.slug}>
                <Link href={`/insurance/${p.slug}`}>
                  <Icon name={p.icon} />
                  <b>{p.name}</b>
                </Link>
              </li>
            ))}
        </ul>
      </section>
    </Shell>
  );
}
