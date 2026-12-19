"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { agentForZip, agents, map, project, texasPath } from "./agents";
import { telHref } from "./content";
import { Avatar, Icon } from "./icons";

export function AgentFinder() {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState("austin");

  const term = query.trim().toLowerCase();
  const isZip = /^\d+$/.test(term);
  const matches = !term
    ? agents
    : isZip
      ? term.length < 3
        ? agents
        : [agentForZip(term)].filter((a) => a !== undefined)
      : agents.filter((a) =>
          [a.name, a.city, a.knows, ...a.languages].some((v) => v.toLowerCase().includes(term)),
        );
  const active = matches.some((a) => a.id === picked) ? picked : matches[0]?.id;

  return (
    <div className="finder">
      <div className="finder-map">
        <div style={{ aspectRatio: `${map.width} / ${map.height}` }}>
          <svg viewBox={`0 0 ${map.width} ${map.height}`} aria-hidden="true">
            <path d={texasPath} />
          </svg>
          {agents.map((a) => {
            const [x, y] = project(a.lon, a.lat);
            const at: CSSProperties = { left: `${(x / map.width) * 100}%`, top: `${(y / map.height) * 100}%` };
            return (
              <button
                key={a.id}
                type="button"
                className="pin"
                style={at}
                data-side={a.label ?? (x > map.width / 2 ? "left" : "right")}
                data-dim={!matches.includes(a)}
                aria-pressed={a.id === active}
                aria-label={`Show the ${a.city} agent`}
                onClick={() => {
                  setQuery("");
                  setPicked(a.id);
                }}
              >
                <i />
                <span>{a.city}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="finder-list">
        <div className="field">
          <label htmlFor="agent-search">ZIP code, city or language</label>
          <input
            id="agent-search"
            type="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <p className="sr-only" aria-live="polite">
          {term ? `${matches.length} found` : ""}
        </p>
        {matches.length === 0 && (
          <p className="finder-empty">
            {isZip
              ? "That ZIP code is outside Texas, where our agents are licensed. Check the number, or search by city."
              : "No agent matches that. Try a city such as Houston, or a language."}
          </p>
        )}
        <ul>
          {matches.map((a) => (
            <li key={a.id} data-active={a.id === active}>
              <button type="button" aria-expanded={a.id === active} onClick={() => setPicked(a.id)}>
                <Avatar variant={a.avatar} />
                <span>
                  <b>{a.name}</b>
                  {a.city}
                </span>
              </button>
              {a.id === active && (
                <div>
                  <dl>
                    <dt>Knows</dt>
                    <dd>{a.knows}</dd>
                    <dt>Speaks</dt>
                    <dd>{a.languages.join(", ")}</dd>
                  </dl>
                  <div className="finder-actions">
                    <Link className="btn btn-ink" href={`/quote?agent=${a.id}`}>
                      Quote with {a.name.split(" ")[0]}
                    </Link>
                    <a className="btn btn-outline" href={telHref(a.phone)}>
                      <Icon name="phone" /> {a.phone}
                    </a>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
