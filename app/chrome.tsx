"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { NavGroup } from "./content";
import { Icon } from "./icons";

/** Navigation over the masthead. One panel is open at a time. */
export function Bar({ current, menu }: { current?: string; menu: NavGroup[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      ref.current?.querySelector<HTMLElement>("[aria-expanded=true]")?.focus();
      setOpen(null);
    };
    const onPointer = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(null);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const toggle = (name: string) => setOpen((now) => (now === name ? null : name));
  const link = (item: { label: string; href: string }) => (
    <Link key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined} onClick={() => setOpen(null)}>
      {item.label}
    </Link>
  );

  return (
    <header className="bar" ref={ref}>
      <nav className="bar-links" aria-label="Main">
        {menu.map((group) => (
          <div key={group.label} className="bar-group">
            <button
              type="button"
              className="pill"
              aria-expanded={open === group.label}
              aria-controls={`nav-${group.label}`}
              data-current={group.items.some((i) => i.href === current)}
              onClick={() => toggle(group.label)}
            >
              {group.label}
              <Icon name="chevron" />
            </button>
            <div id={`nav-${group.label}`} className="menu" data-open={open === group.label} inert={open !== group.label}>
              {group.items.map(link)}
            </div>
          </div>
        ))}
      </nav>
      <div className="bar-actions">
        <Link className="quote" href="/quote">
          Get a quote
          <span>
            <Icon name="arrowUpRight" />
          </span>
        </Link>
        <button
          type="button"
          className="menu-button"
          aria-expanded={open === "all"}
          aria-controls="menu"
          aria-label={open === "all" ? "Close menu" : "Open menu"}
          onClick={() => toggle("all")}
        >
          <Icon name={open === "all" ? "close" : "menu"} />
        </button>
        <nav id="menu" aria-label="All pages" className="menu menu-all" data-open={open === "all"} inert={open !== "all"}>
          {menu.map((group) => (
            <div key={group.label}>
              <h2>{group.label}</h2>
              {group.items.map(link)}
            </div>
          ))}
          <Link className="btn btn-gold" href="/quote" onClick={() => setOpen(null)}>
            Get a quote
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function NotchShape() {
  return (
    <svg viewBox="0 0 300 68" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0-2V0c28 0 37 13 46 30 11 21 19 38 42 38h124c23 0 31-17 42-38 9-17 18-30 46-30v-2Z" />
    </svg>
  );
}

/** Looping clip behind a headline. Stays on its first frame under reduced motion. */
export function Footage() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !still.matches) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);
  return (
    <video ref={ref} src="/media/family.mp4" poster="/media/family.jpg" muted loop playsInline preload="metadata" aria-hidden="true" />
  );
}
