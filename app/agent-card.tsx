import Image from "next/image";
import type { ReactNode } from "react";
import type { Profile } from "@/lib/profiles";

const initials = (name: string) => {
  const words = name.split(" ");
  return [words[0], words.length > 1 ? words.at(-1)! : ""].map((w) => [...w][0] ?? "").join("").toUpperCase();
};

/** `products` holds the names to show for what the agent helps with. */
export function AgentCard({ agent, products, places, children }: { agent: Profile; products: { slug: string; name: string }[]; places: { region: string }[]; children?: ReactNode }) {
  const helps = products.filter((p) => agent.helps.includes(p.slug)).map((p) => p.name);
  return (
    <article className="agent">
      {agent.photo ? (
        <Image src={`/agent-photo/${agent.photo}`} alt="" width={640} height={640} unoptimized />
      ) : (
        <span className="agent-initials" aria-hidden="true">
          {initials(agent.name)}
        </span>
      )}
      <h3>{agent.name}</h3>
      <p>{agent.bio}</p>
      <dl>
        <dt>Licensed in</dt>
        <dd>{places.map((p) => p.region).join(", ") || "No checked licence yet"}</dd>
        <dt>Speaks</dt>
        <dd>{agent.languages.join(", ")}</dd>
        {helps.length > 0 && (
          <>
            <dt>Helps with</dt>
            <dd>{helps.join(", ")}</dd>
          </>
        )}
      </dl>
      {children}
    </article>
  );
}
