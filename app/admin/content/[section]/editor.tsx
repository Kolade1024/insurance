"use client";

import { useState, useTransition } from "react";
import type { State } from "../../../action-form";
import type { ContentField, Item, Value } from "@/lib/content-fields";
import { DatePicker, Select } from "../../../pickers";
import { saveSection } from "../../actions";

type Row = Item & { _key: string };

function Box({ id, field, value, onChange }: { id: string; field: ContentField; value: string; onChange: (value: string) => void }) {
  const shared = { id, value, "aria-describedby": field.hint ? `${id}-note` : undefined };
  return (
    <div className="field">
      <label htmlFor={id}>{field.label}</label>
      {field.type === "choice" ? (
        <Select {...shared} onChange={onChange} options={Object.entries(field.options!).map(([v, label]) => ({ value: v, label }))} />
      ) : field.type === "date" ? (
        <DatePicker {...shared} onChange={onChange} noFuture />
      ) : field.type === "line" ? (
        <input {...shared} maxLength={300} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <textarea {...shared} rows={field.type === "lines" ? 5 : 4} maxLength={field.type === "text" ? 5000 : undefined} onChange={(e) => onChange(e.target.value)} />
      )}
      {field.hint && (
        <p className="note" id={`${id}-note`}>
          {field.hint}
        </p>
      )}
    </div>
  );
}

export function Editor({ id, fields, value }: { id: string; fields: ContentField[]; value: Value }) {
  const [plain, setPlain] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.filter((f) => f.type !== "list").map((f) => [f.name, f.type === "lines" ? (value[f.name] as string[]).join("\n") : String(value[f.name] ?? "")])),
  );
  const [lists, setLists] = useState<Record<string, Row[]>>(() =>
    Object.fromEntries(fields.filter((f) => f.type === "list").map((f) => [f.name, (value[f.name] as Item[]).map((item, i) => ({ ...item, _key: `saved-${i}` }))])),
  );
  const [state, setState] = useState<State>(null);
  const [pending, start] = useTransition();

  const change = (name: string, rows: (rows: Row[]) => Row[]) => {
    setState(null);
    setLists((all) => ({ ...all, [name]: rows(all[name]) }));
  };

  return (
    <form
      className="admin-form"
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const input = Object.fromEntries(
          fields.map((f) => [
            f.name,
            f.type === "list" ? lists[f.name].map((row) => Object.fromEntries(f.fields!.map((x) => [x.name, row[x.name] ?? ""]))) : f.type === "lines" ? plain[f.name].split("\n") : plain[f.name],
          ]),
        );
        start(async () => {
          let result: State;
          try {
            result = await saveSection(id, input);
          } catch {
            result = { ok: false, message: "That didn't save. Your text is still here, so please try again." };
          }
          setState(result);
        });
      }}
    >
      {fields.map((f) =>
        f.type === "list" ? (
          <fieldset key={f.name} className="rows">
            <legend>{f.label}</legend>
            {lists[f.name].map((row, i) => (
              <div key={row._key} className="admin-card">
                {f.fields!.map((x) => (
                  <Box
                    key={x.name}
                    id={`${f.name}-${row._key}-${x.name}`}
                    field={x}
                    value={row[x.name] ?? ""}
                    onChange={(v) => change(f.name, (rows) => rows.map((r) => (r === row ? { ...r, [x.name]: v } : r)))}
                  />
                ))}
                <div className="row-tools">
                  {i > 0 && (
                    <button type="button" className="btn btn-outline" aria-label={`Move ${f.item} ${i + 1} up`} onClick={() => change(f.name, (rows) => rows.toSpliced(i - 1, 2, rows[i], rows[i - 1]))}>
                      Move up
                    </button>
                  )}
                  <button type="button" className="btn btn-outline" aria-label={`Remove ${f.item} ${i + 1}`} onClick={() => change(f.name, (rows) => rows.filter((r) => r !== row))}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button type="button" className="btn btn-outline" onClick={() => change(f.name, (rows) => [...rows, { _key: crypto.randomUUID() } as Row])}>
              Add a {f.item}
            </button>
          </fieldset>
        ) : (
          <Box
            key={f.name}
            id={f.name}
            field={f}
            value={plain[f.name]}
            onChange={(v) => {
              setState(null);
              setPlain((all) => ({ ...all, [f.name]: v }));
            }}
          />
        ),
      )}
      <button className="btn btn-ink" disabled={pending}>
        {pending ? "Saving" : "Save"}
      </button>
      <p role="status" className="admin-message" data-ok={state?.ok}>
        {state?.message}
      </p>
    </form>
  );
}
