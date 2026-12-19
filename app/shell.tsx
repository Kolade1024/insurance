import Link from "next/link";
import type { ReactNode } from "react";
import { Bar, Footage, NotchShape } from "./chrome";
import { brand, scenes } from "./content";
import { Footer } from "./footer";
import { Icon } from "./icons";

/** Frame, footage, navigation and footer around every page except the home page. */
export function Shell({
  scene,
  title,
  intro,
  current,
  action,
  compact = false,
  children,
}: {
  scene: "home" | "drive" | "weekends" | "family";
  title: string;
  intro: string;
  /** The nav link to mark as the current page. */
  current?: string;
  action?: ReactNode;
  compact?: boolean;
  children?: ReactNode;
}) {
  const { focus } = scenes.find((s) => s.id === scene)!;
  return (
    <>
      <div
        className="sheet-backdrop"
        aria-hidden="true"
        style={{ backgroundImage: `url(/media/${scene}-blur.jpg)` }}
      />
      <div className="sheet">
        <div className="masthead" data-compact={compact}>
          <div className="masthead-media">
            <Footage scene={scene} focus={focus} />
          </div>
          <Bar current={current} />
          <Link className="notch" href="/" aria-label={`${brand.name}, home page`}>
            <NotchShape />
            <span>
              <Icon name="shield" />
              {brand.name}
            </span>
          </Link>
          <div className="masthead-copy">
            <h1>
              {title}
              <i>.</i>
            </h1>
            <div>
              <p>{intro}</p>
              {action}
            </div>
          </div>
        </div>
        <main>{children}</main>
      </div>
      <Footer />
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
