import { countries, regions } from "@/lib/forms";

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

/** One menu for both countries. The value looks like "CA:Ontario". */
export function PlaceField({ label }: { label: string }) {
  return (
    <div className="field">
      <label htmlFor="place">{label}</label>
      <select id="place" name="place" required defaultValue="">
        <option value="">Choose</option>
        {countries.map((c) => (
          <optgroup key={c.value} label={c.label}>
            {regions[c.value].map((r) => (
              <option key={r} value={`${c.value}:${r}`}>
                {r}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}
