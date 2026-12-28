import { countries, regions } from "@/lib/forms";
import { Select, type Option } from "./pickers";

export function TextField({ name, label, hint, type = "text", optional, ...rest }: { name: string; label: string; hint?: string; type?: string; optional?: boolean; defaultValue?: string; autoComplete?: string; maxLength?: number; minLength?: number; autoFocus?: boolean }) {
  return (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {optional && <small> (optional)</small>}
      </label>
      <input id={name} name={name} type={type} required={!optional} aria-describedby={hint ? `${name}-note` : undefined} maxLength={type === "email" ? 254 : 160} {...rest} />
      {hint && (
        <p className="note" id={`${name}-note`}>
          {hint}
        </p>
      )}
    </div>
  );
}

const places: Option[] = countries.flatMap((c) => regions[c.value].map((r) => ({ value: `${c.value}:${r}`, label: r, group: c.label })));

/** One menu for both countries. The value looks like "CA:Ontario". */
export function PlaceField({ label }: { label: string }) {
  return (
    <div className="field">
      <label htmlFor="place">{label}</label>
      <Select id="place" name="place" required options={places} />
    </div>
  );
}
