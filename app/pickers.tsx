"use client";

import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { Icon } from "./icons";

export type Option = { value: string; label: string; /** A second line, shown in the list only. */ help?: string; /** Options that share a group must sit together. */ group?: string };

type Shared = {
  id: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

/** Shows the panel above everything else on the page, next to its button, and closes it on a press elsewhere. */
function usePanel(open: boolean, close: () => void, button: RefObject<HTMLElement | null>, panel: RefObject<HTMLElement | null>, matchWidth: boolean) {
  const onClose = useEffectEvent(close);
  useLayoutEffect(() => {
    const box = panel.current;
    const anchor = button.current;
    if (!open || !box || !anchor) return;
    box.showPopover();
    const place = () => {
      const gap = 6;
      const edge = 8;
      const a = anchor.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      if (matchWidth) box.style.setProperty("width", `${a.width}px`);
      const below = height - a.bottom - gap - edge;
      const above = a.top - gap - edge;
      const wanted = Math.min(box.scrollHeight + 2, 340);
      const up = below < wanted && above > below;
      box.style.setProperty("max-height", `${Math.max(120, matchWidth ? Math.min(340, up ? above : below) : height - 2 * edge)}px`);
      const top = up ? a.top - gap - box.offsetHeight : a.bottom + gap;
      box.style.setProperty("top", `${matchWidth ? top : Math.max(edge, Math.min(top, height - box.offsetHeight - edge))}px`);
      box.style.setProperty("left", `${Math.max(edge, Math.min(a.left, width - box.offsetWidth - edge))}px`);
    };
    const outside = (event: Event) => {
      if (!box.contains(event.target as Node) && !anchor.contains(event.target as Node)) onClose();
    };
    const scrolled = (event: Event) => {
      if (!box.contains(event.target as Node)) place();
    };
    const resized = new ResizeObserver(place);
    place();
    resized.observe(box);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("scroll", scrolled, true);
    window.addEventListener("resize", place);
    return () => {
      resized.disconnect();
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("scroll", scrolled, true);
      window.removeEventListener("resize", place);
    };
  }, [open, button, panel, matchWidth]);
}

/** The current answer, whether the page or this picker is in charge of it. */
function useAnswer({ value: given, defaultValue = "", onChange }: Shared) {
  const [own, setOwn] = useState(defaultValue);
  const [missing, setMissing] = useState(false);
  const set = (next: string) => {
    setOwn(next);
    setMissing(false);
    onChange?.(next);
  };
  return { value: given ?? own, set, missing, setMissing };
}

/** The value the form sends. It's a real text box, out of sight, so the browser still checks "required". */
function Answer({
  value,
  button,
  onReset,
  onMissing,
  ...rest
}: { value: string; button: RefObject<HTMLButtonElement | null>; onReset: () => void; onMissing: () => void } & Pick<Shared, "name" | "required" | "disabled">) {
  const input = useRef<HTMLInputElement>(null);
  const reset = useEffectEvent(onReset);
  useEffect(() => {
    const form = input.current?.form;
    const listen = () => reset();
    form?.addEventListener("reset", listen);
    return () => form?.removeEventListener("reset", listen);
  }, []);
  return (
    <input
      ref={input}
      className="pick-value"
      value={value}
      tabIndex={-1}
      aria-hidden="true"
      autoComplete="off"
      onChange={() => {}}
      onInvalid={(event) => {
        event.preventDefault();
        onMissing();
        const first = event.currentTarget.form?.querySelector(":is(input, textarea):invalid");
        if (first === event.currentTarget) setTimeout(() => button.current?.focus());
      }}
      {...rest}
    />
  );
}

function Missing({ id, text }: { id: string; text: string }) {
  return (
    <p className="note" id={id} data-error="true">
      {text}
    </p>
  );
}

export function Select({ options, empty = "Choose", ...props }: Shared & { options: readonly Option[]; /** Shown until something is chosen. */ empty?: string }) {
  const { id, name, required, disabled } = props;
  const { value, set, missing, setMissing } = useAnswer(props);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const listId = useId();
  const chosen = options.findIndex((o) => o.value === value);
  const optionId = (i: number) => `${listId}-${i}`;
  usePanel(open, () => setOpen(false), button, panel, true);

  useLayoutEffect(() => {
    if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);

  const show = (at = Math.max(0, chosen)) => {
    setActive(at);
    setOpen(true);
    // Safari doesn't focus a button when it's pressed.
    button.current?.focus();
  };
  const choose = (i: number) => {
    if (options[i]) set(options[i].value);
    setOpen(false);
  };

  function onKeyDown(event: KeyboardEvent) {
    const { key } = event;
    const last = options.length - 1;
    const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 8, PageUp: -8 }[key];
    const typing = key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && (key !== " " || event.timeStamp - typed.current.at < 700);
    if (typing) {
      event.preventDefault();
      const text = (event.timeStamp - typed.current.at < 700 ? typed.current.text : "") + key.toLowerCase();
      typed.current = { text, at: event.timeStamp };
      // Pressing one letter again and again walks through the matches.
      const same = [...text].every((c) => c === text[0]);
      const find = same ? text[0] : text;
      const from = (open ? active : Math.max(0, chosen)) + (same ? 1 : 0);
      const hit = options.map((_, i) => (from + i) % options.length).find((i) => options[i].label.toLowerCase().startsWith(find));
      if (!open) show(hit);
      else if (hit !== undefined) setActive(hit);
    } else if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(key)) {
        event.preventDefault();
        show();
      }
    } else if (key === "Tab") choose(active);
    else if (key === "Enter" || key === " ") {
      event.preventDefault();
      choose(active);
    } else if (key === "Escape") {
      event.preventDefault();
      setOpen(false);
    } else if (step || key === "Home" || key === "End") {
      event.preventDefault();
      setActive(key === "Home" ? 0 : key === "End" ? last : Math.max(0, Math.min(last, active + step!)));
    }
  }

  const row = (o: Option, i: number) => (
    <div key={o.value} id={optionId(i)} role="option" aria-selected={i === chosen} data-active={i === active} data-value={o.value} className="pick-option" onPointerMove={() => i !== active && setActive(i)} onClick={() => choose(i)}>
      <span>
        {o.label}
        {o.help && <small>{o.help}</small>}
      </span>
      {i === chosen && <Icon name="check" />}
    </div>
  );
  const groups: { name?: string; rows: [Option, number][] }[] = [];
  options.forEach((o, i) => {
    if (!groups.length || groups.at(-1)!.name !== o.group) groups.push({ name: o.group, rows: [] });
    groups.at(-1)!.rows.push([o, i]);
  });

  return (
    <div className="pick">
      <Answer value={value} button={button} onReset={() => set(props.defaultValue ?? "")} onMissing={() => setMissing(true)} name={name} required={required} disabled={disabled} />
      <button
        ref={button}
        id={id}
        type="button"
        role="combobox"
        className="pick-button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? optionId(active) : undefined}
        aria-required={required}
        aria-invalid={props["aria-invalid"] || missing || undefined}
        aria-describedby={[props["aria-describedby"], missing && `${id}-missing`].filter(Boolean).join(" ") || undefined}
        disabled={disabled}
        data-empty={chosen < 0}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        <span>{options[chosen]?.label ?? empty}</span>
        <Icon name="chevron" />
      </button>
      {open && (
        // Keeping the press from moving focus lets the button go on handling the keys.
        <div ref={panel} id={listId} role="listbox" aria-labelledby={id} popover="manual" className="pick-panel pick-list" onMouseDown={(e) => e.preventDefault()}>
          {groups.map((g) =>
            g.name ? (
              <div key={g.name} role="group" aria-label={g.name}>
                <p className="pick-group" aria-hidden="true">
                  {g.name}
                </p>
                {g.rows.map(([o, i]) => row(o, i))}
              </div>
            ) : (
              g.rows.map(([o, i]) => row(o, i))
            ),
          )}
        </div>
      )}
      {missing && <Missing id={`${id}-missing`} text="Choose an option." />}
    </div>
  );
}

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Dates are handled in UTC so a day never shifts with the clock.
const parse = (value: string) => {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
};
const text = (date: Date) => date.toISOString().slice(0, 10);
const today = () => {
  const now = new Date();
  return text(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
};
const addDays = (value: string, days: number) => {
  const date = parse(value)!;
  date.setUTCDate(date.getUTCDate() + days);
  return text(date);
};
/** The same day in another month, or that month's last day. */
const addMonths = (value: string, count: number) => {
  const date = parse(value)!;
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + count + 1, 0));
  last.setUTCDate(Math.min(date.getUTCDate(), last.getUTCDate()));
  return text(last);
};
const readable = (value: string) => {
  const date = parse(value);
  return date ? `${months[date.getUTCMonth()].slice(0, 3)} ${date.getUTCDate()}, ${date.getUTCFullYear()}` : "";
};

/** Sends dates as 2027-01-15. */
export function DatePicker({ noFuture, empty = "Choose a date", ...props }: Shared & { /** Days after today can't be chosen. */ noFuture?: boolean; empty?: string }) {
  const { id, name, required, disabled } = props;
  const { value, set, missing, setMissing } = useAnswer(props);
  const [open, setOpen] = useState(false);
  /** The day the arrow keys are on. Its month is the one shown. */
  const [day, setDay] = useState("");
  const [now, setNow] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  usePanel(open, () => setOpen(false), button, panel, false);

  useLayoutEffect(() => {
    if (open && moveFocus.current) panel.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    moveFocus.current = false;
  }, [open, day]);

  const allowed = (d: string) => !noFuture || d <= now;
  const go = (d: string, focus: boolean) => {
    moveFocus.current = focus;
    setDay(allowed(d) ? d : now);
  };
  const show = () => {
    const current = today();
    moveFocus.current = true;
    setNow(current);
    setDay(parse(value) ? value : current);
    setOpen(true);
  };
  const finish = (next?: string) => {
    if (next !== undefined) set(next);
    setOpen(false);
    button.current?.focus();
  };

  function onDayKey(event: KeyboardEvent) {
    const weekday = parse(day)!.getUTCDay();
    const year = event.shiftKey ? 12 : 1;
    const next = {
      ArrowLeft: () => addDays(day, -1),
      ArrowRight: () => addDays(day, 1),
      ArrowUp: () => addDays(day, -7),
      ArrowDown: () => addDays(day, 7),
      Home: () => addDays(day, -weekday),
      End: () => addDays(day, 6 - weekday),
      PageUp: () => addMonths(day, -year),
      PageDown: () => addMonths(day, year),
    }[event.key];
    if (!next) return;
    event.preventDefault();
    go(next(), true);
  }

  const shown = parse(day);
  const first = shown && `${day.slice(0, 8)}01`;
  const weeks: string[][] = [];
  if (first) {
    for (let d = addDays(first, -parse(first)!.getUTCDay()); d < addMonths(first, 1); d = addDays(d, 7)) weeks.push(weekdays.map((_, i) => addDays(d, i)));
  }

  return (
    <div className="pick">
      <Answer value={value} button={button} onReset={() => set(props.defaultValue ?? "")} onMissing={() => setMissing(true)} name={name} required={required} disabled={disabled} />
      <button
        ref={button}
        id={id}
        type="button"
        role="combobox"
        className="pick-button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${id}-calendar` : undefined}
        aria-required={required}
        aria-invalid={props["aria-invalid"] || missing || undefined}
        aria-describedby={[props["aria-describedby"], missing && `${id}-missing`].filter(Boolean).join(" ") || undefined}
        disabled={disabled}
        data-empty={!value}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" || open) return;
          event.preventDefault();
          show();
        }}
      >
        <span>{readable(value) || empty}</span>
        <Icon name="calendar" />
      </button>
      {open && shown && (
        <div
          ref={panel}
          id={`${id}-calendar`}
          role="dialog"
          aria-label="Choose a date"
          popover="manual"
          className="pick-panel calendar"
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            finish();
          }}
          onBlur={(event) => {
            const to = event.relatedTarget;
            if (to && !event.currentTarget.contains(to) && to !== button.current) setOpen(false);
          }}
        >
          <div className="calendar-head">
            <button type="button" aria-label="Previous month" onClick={() => go(addMonths(day, -1), false)}>
              <Icon name="chevron" />
            </button>
            <p aria-live="polite">
              {months[shown.getUTCMonth()]} {shown.getUTCFullYear()}
            </p>
            <button type="button" aria-label="Next month" disabled={!allowed(addMonths(first!, 1))} onClick={() => go(addMonths(day, 1), false)}>
              <Icon name="chevron" />
            </button>
          </div>
          <table onKeyDown={onDayKey}>
            <thead>
              <tr>
                {weekdays.map((w) => (
                  <th key={w} scope="col" abbr={w}>
                    {w.slice(0, 2)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week) => (
                <tr key={week[0]}>
                  {week.map((d) => (
                    <td key={d}>
                      {d.slice(0, 7) === day.slice(0, 7) && (
                        <button
                          type="button"
                          data-day={d}
                          tabIndex={d === day ? 0 : -1}
                          disabled={!allowed(d)}
                          aria-label={`${weekdays[parse(d)!.getUTCDay()]}, ${readable(d)}`}
                          aria-pressed={d === value}
                          aria-current={d === now ? "date" : undefined}
                          onClick={() => finish(d)}
                        >
                          {Number(d.slice(8))}
                        </button>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="calendar-foot">
            <button type="button" onClick={() => finish(now)}>
              Today
            </button>
            {!required && value && (
              <button type="button" onClick={() => finish("")}>
                Clear
              </button>
            )}
          </div>
        </div>
      )}
      {missing && <Missing id={`${id}-missing`} text="Choose a date." />}
    </div>
  );
}
