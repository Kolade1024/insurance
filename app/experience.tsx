"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Bar, NotchShape } from "./chrome";
import { brand, bundle, hero, policies, scenes, type Scene } from "./content";
import { Avatar, Icon } from "./icons";

const SCENE_MS = 5500;
const CROSSFADE_MS = 900;

type Phase = "hero" | "wheel" | "bundle";
type Vars = CSSProperties & Record<`--${string}`, string | number>;

const motionQuery = "(prefers-reduced-motion: reduce)";
function useReducedMotion() {
  return useSyncExternalStore(
    (notify) => {
      const query = matchMedia(motionQuery);
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => matchMedia(motionQuery).matches,
    () => false,
  );
}

/** Tag position at a given second, interpolated between the tracked points. */
function trackAt(track: Scene["track"], time: number) {
  const next = track.findIndex(([t]) => t > time);
  if (next === -1) return track[track.length - 1].slice(1);
  if (next === 0) return track[0].slice(1);
  const [t0, x0, y0] = track[next - 1];
  const [t1, x1, y1] = track[next];
  const k = (time - t0) / (t1 - t0);
  return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
}

export function Experience() {
  const reducedMotion = useReducedMotion();
  const [{ active, previous }, setScene] = useState({ active: 0, previous: -1 });
  const [phase, setPhase] = useState<Phase>("hero");
  const [held, setHeld] = useState(false); // pointer or keyboard focus is on the cards
  const [chosen, setChosen] = useState(false); // visitor picked a card, so stop rotating

  const heroRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const rotating = phase === "hero" && !chosen && !reducedMotion;

  const show = (index: number) =>
    setScene((s) => (s.active === index ? s : { active: index, previous: s.active }));

  // The hero is pushed up inside the frame by the scroll; later phases play on their own clock.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // Already navigated away: the refs clear before this effect is cleaned up.
      if (!heroRef.current || !panelRef.current) return;
      const screens = window.scrollY / window.innerHeight;
      const lift = Math.min(1, Math.max(0, screens));
      heroRef.current.style.transform = `translate3d(0, ${-lift * 100}%, 0)`;
      heroRef.current.inert = lift > 0.9;
      panelRef.current.style.transform = `translate3d(0, ${(1 - lift) * 100}%, 0)`;
      setPhase(screens < 0.8 ? "hero" : screens < 1.9 ? "wheel" : "bundle");
    };
    const request = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  const stateOf = (i: number) => (i === active ? "active" : i === previous ? "previous" : "idle");

  return (
    <main className="track">
      <div className="stage" data-phase={phase}>
        <div className="backdrop" aria-hidden="true">
          {scenes.map((s, i) => (
            <div
              key={s.id}
              data-state={stateOf(i)}
              style={{ backgroundImage: `url(/media/${s.id}-blur.jpg)` }}
            />
          ))}
        </div>

        <div className="frame">
          <div className="hero" ref={heroRef}>
            <div className="scenes" aria-hidden="true">
              {scenes.map((scene, i) => (
                <SceneMedia
                  key={scene.id}
                  scene={scene}
                  state={stateOf(i)}
                  preload={i === (active + 1) % scenes.length}
                  playing={phase === "hero" && !reducedMotion}
                />
              ))}
            </div>

            <Bar />

            <div className="copy">
              <h1>
                <span className="sr-only">
                  {hero.lead} {scenes.map((s) => s.word).join(", ")}.
                </span>
                <span className="lead" aria-hidden="true">
                  {hero.lead}
                </span>
                <span className="roller" aria-hidden="true">
                  {scenes.map((s, i) => (
                    <span key={s.id} data-state={stateOf(i)}>
                      {s.word}
                      <i>.</i>
                    </span>
                  ))}
                </span>
              </h1>
              <p>
                {hero.sub[0]} <br />
                {hero.sub[1]}
              </p>
            </div>

            <div className="dock">
              <div className="stat">
                <strong>{hero.stat.value}</strong>
                <span>
                  {hero.stat.label[0]} <br />
                  {hero.stat.label[1]}
                </span>
                <div className="faces">
                  <Avatar variant={0} />
                  <Avatar variant={1} />
                  <Avatar variant={2} />
                </div>
              </div>

              <ul
                className="cards"
                data-rotating={rotating}
                data-held={held}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
                onPointerLeave={() => setHeld(false)}
                onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
                onBlur={() => setHeld(false)}
              >
                {scenes.map((s, i) => (
                  <li key={s.id} className="card" data-active={i === active}>
                    <button
                      type="button"
                      aria-current={i === active}
                      aria-label={`Show ${s.policy} insurance`}
                      onClick={() => {
                        setChosen(true);
                        show(i);
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/media/${s.id}-thumb.jpg`} alt="" width={240} height={240} />
                      <span className="card-label">
                        <Icon name={s.icon} />
                        <b>{s.policy}</b>
                      </span>
                    </button>
                    <div className="card-detail" inert={i !== active}>
                      <p className="card-name">
                        <Icon name={s.icon} />
                        {s.policy}
                      </p>
                      <p className="card-carrier">Best match · {s.carrier}</p>
                      <p className="card-price">
                        ${s.price}
                        <small>/mo</small>
                      </p>
                      <Link
                        className="go"
                        href={`/quote?policies=${s.policy.toLowerCase()}`}
                        aria-label={`Get a ${s.policy} quote`}
                      >
                        <svg viewBox="0 0 48 48" aria-hidden="true">
                          <circle
                            cx="24"
                            cy="24"
                            r="22"
                            pathLength="1"
                            style={{ animationDuration: `${SCENE_MS}ms` }}
                            onAnimationEnd={() => rotating && show((i + 1) % scenes.length)}
                          />
                        </svg>
                        <Icon name="arrowRight" />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="panel" ref={panelRef}>
            <Wheel open={phase === "wheel"} />
            <BundlePrice playing={phase === "bundle"} reducedMotion={reducedMotion} />
            <div className="hub" aria-hidden="true">
              <Icon name="shield" />
            </div>
          </div>

          <a className="notch" href="#" aria-label={`${brand.name}, back to top`}>
            <NotchShape />
            <span>
              <Icon name="shield" />
              {brand.name}
            </span>
          </a>
        </div>
      </div>
    </main>
  );
}

function SceneMedia({
  scene,
  state,
  preload,
  playing,
}: {
  scene: Scene;
  state: "active" | "previous" | "idle";
  preload: boolean;
  playing: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const active = state === "active";

  useEffect(() => {
    if (active) videoRef.current!.currentTime = 0;
  }, [active]);

  useEffect(() => {
    const video = videoRef.current!;
    if (!active || !playing) {
      // Keep the outgoing clip moving until it has faded out.
      const timer = setTimeout(() => video.pause(), CROSSFADE_MS);
      return () => clearTimeout(timer);
    }
    // Browsers may refuse autoplay (e.g. low power mode); the poster stays up.
    video.play().catch(() => {});
    if (scene.track.length < 2) return;
    let frame = requestAnimationFrame(function follow() {
      const [x, y] = trackAt(scene.track, video.currentTime);
      if (!tagRef.current) return;
      tagRef.current.style.left = `${x}%`;
      tagRef.current.style.top = `${y}%`;
      frame = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(frame);
  }, [active, playing, scene.track]);

  const [, x, y] = scene.track[0];
  return (
    <div className="scene" data-state={state} style={{ "--focus": scene.focus } as Vars}>
      <video
        ref={videoRef}
        src={`/media/${scene.id}.mp4`}
        poster={`/media/${scene.id}.jpg`}
        muted
        loop
        playsInline
        preload={active || preload ? "auto" : "none"}
      />
      <div className="shade" />
      <div className="tag" ref={tagRef} style={{ left: `${x}%`, top: `${y}%` }}>
        <div>
          <i />
          <b>{scene.tag.title}</b>
          <span>{scene.tag.detail}</span>
        </div>
      </div>
    </div>
  );
}

function Wheel({ open }: { open: boolean }) {
  return (
    <section className="wheel" aria-label="Policies we compare">
      <ul inert={!open}>
        {policies.map((p, i) => {
          const angle = (i / policies.length) * 2 * Math.PI;
          const vars: Vars = {
            "--i": i,
            "--x": Math.sin(angle).toFixed(4),
            "--y": (-Math.cos(angle)).toFixed(4),
            "--turn": `${(i / policies.length) * 360}deg`,
          };
          return (
            <li key={p.label} style={vars}>
              <span className="spoke" aria-hidden="true" />
              <Link className="node" href={`/insurance/${p.slug}`}>
                <Icon name={p.icon} />
                <b>{p.label}</b>
                <small>${p.price}/mo</small>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function BundlePrice({ playing, reducedMotion }: { playing: boolean; reducedMotion: boolean }) {
  const numberRef = useRef<HTMLSpanElement>(null);

  // Count down from the full price once it has been struck through.
  useEffect(() => {
    if (!playing || reducedMotion) return;
    const node = numberRef.current!;
    const delay = 1500;
    const duration = 900;
    const start = performance.now();
    let frame = requestAnimationFrame(function count(now) {
      const k = Math.min(1, Math.max(0, (now - start - delay) / duration));
      const eased = 1 - (1 - k) ** 4;
      node.textContent = String(Math.round(bundle.total - bundle.saving * eased));
      if (k < 1) frame = requestAnimationFrame(count);
    });
    return () => {
      cancelAnimationFrame(frame);
      node.textContent = String(bundle.bundled);
    };
  }, [playing, reducedMotion]);

  return (
    <section className="bundle">
      <h2>
        {bundle.title}
        <i>.</i>
      </h2>
      <p className="sr-only">
        ${bundle.total} a month separately, ${bundle.bundled} a month bundled.
      </p>
      <div className="was" aria-hidden="true">
        ${bundle.total}
        <i />
      </div>
      <div className="now" aria-hidden="true">
        <sup>$</sup>
        <span ref={numberRef}>{bundle.bundled}</span>
        <sub>/mo</sub>
      </div>
      <div className="saving">
        <b>Save ${bundle.saving}/mo</b>
        <span>{bundle.note}</span>
      </div>
    </section>
  );
}
