"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { brand, nav, telHref } from "./content";
import { Icon } from "./icons";

/** Navigation over the footage, shared by the home page and every inner page. */
export function Bar({ current }: { current?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const onPointer = (e: PointerEvent) =>
      !menuRef.current?.contains(e.target as Node) && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  const currentOf = (href: string) => (href === current ? "page" : undefined);

  return (
    <header className="bar">
      <nav className="bar-links" aria-label="Main">
        {nav.map((item) => (
          <Link key={item.label} className="pill" href={item.href} aria-current={currentOf(item.href)}>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="bar-actions" ref={menuRef}>
        <a className="pill pill-phone" href={telHref(brand.phone)} aria-label={`Call ${brand.phone}`}>
          <Icon name="phone" />
          <span>{brand.phone}</span>
        </a>
        <Link className="quote" href="/quote">
          Get a quote
          <span>
            <Icon name="arrowUpRight" />
          </span>
        </Link>
        <button
          type="button"
          className="menu-button"
          aria-expanded={menuOpen}
          aria-controls="menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
        <div id="menu" className="menu" data-open={menuOpen} inert={!menuOpen}>
          {[{ label: "Home", href: "/" }, ...nav, { label: "Get a quote", href: "/quote" }].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={currentOf(item.href)}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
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

/** Looping clip behind an inner page's headline. Stays on its first frame under reduced motion. */
export function Footage({ scene, focus }: { scene: string; focus: number }) {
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
    <video
      ref={ref}
      src={`/media/${scene}.mp4`}
      poster={`/media/${scene}.jpg`}
      style={{ objectPosition: `${focus * 100}% 60%` }}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
    />
  );
}
