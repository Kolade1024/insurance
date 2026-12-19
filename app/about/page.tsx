import type { Metadata } from "next";
import Link from "next/link";
import { agents } from "../agents";
import { brand } from "../content";
import { Avatar, Icon } from "../icons";
import { Questions, Shell } from "../shell";

export const metadata: Metadata = {
  title: "About",
  description: `${brand.name} is an independent agency. We compare carriers and work for you, not for one of them.`,
};

const money = [
  { q: "How do you get paid?", a: "The carrier you choose pays us a commission, which is already part of your price. You don't pay us a separate fee for a quote." },
  { q: "Do some carriers pay you more?", a: "Commissions differ, so we show you every quote we receive, not only the one we suggest. Ask your agent what we earn on any of them." },
  { q: "What happens at renewal?", a: "If your price jumps, we compare again. If staying put is the better deal, we'll say so." },
];

export default function Page() {
  return (
    <Shell
      scene="weekends"
      current="/about"
      title="We work for you, not a carrier"
      intro={`${brand.name} is an independent agency in Texas. We don't write the policies. We read them, compare them and tell you which one fits.`}
    >
      <section className="block statement">
        <p>
          Most people end up with a home policy from one company, a car policy from another and a drawer
          full of letters. We started {brand.name} to put all of it in front of <em>one person who knows your name</em>.
        </p>
      </section>

      <section className="block">
        <h2>What changes with an independent agent</h2>
        <div className="compare-wrap">
          <table className="compare">
            <thead>
              <tr>
                <td />
                <th scope="col">One-carrier agent</th>
                <th scope="col">{brand.name}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Who you can buy from</th>
                <td>Mostly their own company</td>
                <td>Every carrier we work with</td>
              </tr>
              <tr>
                <th scope="row">When your price goes up</th>
                <td>They look for discounts</td>
                <td>We compare carriers again</td>
              </tr>
              <tr>
                <th scope="row">If you change carrier</th>
                <td>You get a new agent</td>
                <td>You keep the same one</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="block split">
        <div>
          <h2>How we make money</h2>
          <p>You should know before you take our advice.</p>
        </div>
        <Questions items={money} />
      </section>

      <section className="block">
        <h2>The people you&apos;ll talk to</h2>
        <ul className="people">
          {agents.map((a) => (
            <li key={a.id}>
              <Avatar variant={a.avatar} />
              <b>{a.name}</b>
              <span>{a.city}</span>
            </li>
          ))}
        </ul>
        <Link className="btn btn-ink" href="/find-an-agent">
          Find your agent <Icon name="arrowRight" />
        </Link>
      </section>
    </Shell>
  );
}
