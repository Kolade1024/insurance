import Link from "next/link";
import type { ReactNode } from "react";
import { Bar, Footage, NotchShape } from "./chrome";
import { getContent, menuFor } from "@/lib/content";
import { brand } from "./content";
import { Footer } from "./footer";
import { Icon } from "./icons";
import { Mark } from "./logo";

/** Frame, masthead, navigation and footer around every public page. */
export async function Shell({
  title,
  intro,
  current,
  action,
  look = "mark",
  children,
}: {
  title: string;
  intro: ReactNode;
  /** The nav link to mark as the current page. */
  current?: string;
  action?: ReactNode;
  /** "home" fills the screen with footage, "film" uses a shorter strip, "mark" is plain black. */
  look?: "home" | "film" | "mark";
  children?: ReactNode;
}) {
  const content = await getContent();
  const menu = menuFor(content);
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className="sheet-backdrop" aria-hidden="true" style={{ backgroundImage: "url(/media/family-blur.jpg)" }} />
      <div className="sheet">
        <div className="masthead" data-look={look}>
          <div className="masthead-media">{look === "mark" ? <Mark /> : <Footage />}</div>
          <Bar current={current} menu={menu} />
          <Link className="notch" href="/" aria-label={`${brand.name}, home page`}>
            <NotchShape />
            <span>
              <Mark />
              {brand.name}
            </span>
          </Link>
          <div className="masthead-copy">
            <h1>{title}</h1>
            <div>
              <p>{intro}</p>
              {action && <div className="actions">{action}</div>}
            </div>
          </div>
        </div>
        <main id="content" tabIndex={-1}>
          {children}
        </main>
      </div>
      <Footer content={content} menu={menu} />
    </>
  );
}

export function Questions({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="questions">
      {items.map((item) => (
        <details key={item.q}>
          <summary>
            {item.q}
            <Icon name="plus" />
          </summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export { Steps } from "./steps";
