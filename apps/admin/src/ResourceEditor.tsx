import { useCallback, useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import type { Field, Resource } from "./resources";

type Row = Record<string, any>;

function blank(r: Resource, count: number): Row {
  const o: Row = {};
  for (const f of r.fields) {
    o[f.key] =
      f.type === "list" ? [] :
      f.type === "number" ? (f.key === "sort_order" ? count + 1 : 0) :
      f.type === "bool" ? f.key === "published" :
      f.type === "select" ? f.options?.[0] ?? "" : "";
  }
  return o;
}

function clean(r: Resource, row: Row): Row {
  const out: Row = {};
  for (const f of r.fields) {
    const v = row[f.key];
    out[f.key] = f.type === "list"
      ? (v as string[]).map((s) => s.trim()).filter(Boolean)
      : typeof v === "string" ? v.trim() : v;
  }
  if (row.id !== undefined) out.id = row.id;
  return out;
}

function FieldInput({ f, value, onChange, table, disabled }: {
  f: Field; value: any; onChange: (v: any) => void; table: string; disabled: boolean;
}) {
  switch (f.type) {
    case "textarea":
      return <textarea rows={5} value={value ?? ""} disabled={disabled} onChange={(e) => onChange(e.target.value)} />;
    case "list":
      return <textarea rows={6} value={((value ?? []) as string[]).join("\n")} disabled={disabled}
        onChange={(e) => onChange(e.target.value.split("\n"))} />;
    case "number":
      return <input type="number" value={value ?? 0} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} />;
    case "bool":
      return <input type="checkbox" checked={!!value} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />;
    case "select":
      return (
        <select value={value ?? ""} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
          {f.options?.map((o) => <option key={o}>{o}</option>)}
        </select>
      );
    case "image":
      return (
        <div>
          <input value={value ?? ""} disabled={disabled} placeholder="https://… or upload below" onChange={(e) => onChange(e.target.value)} />
          {!disabled && (
            <input type="file" accept="image/*" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const path = `${table}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
              const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type });
              if (error) return alert(error.message);
              onChange(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
            }} />
          )}
          {value && <img className="thumb" src={value} alt="" />}
        </div>
      );
    default:
      return <input value={value ?? ""} disabled={disabled} onChange={(e) => onChange(e.target.value)} />;
  }
}

export default function ResourceEditor({ resource }: { resource: Resource }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [sel, setSel] = useState<Row | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const base = supabase.from(resource.table).select("*");
    const q = resource.singleton
      ? base.eq("id", 1)
      : resource.orderBy === "created_at"
        ? base.order("created_at", { ascending: false })
        : base.order("sort_order");
    const { data, error } = await q;
    if (error) return setMsg(error.message);
    const list = (data ?? []) as Row[];
    setRows(list);
    setSel(resource.singleton ? list[0] ?? { ...blank(resource, 0), id: 1 } : null);
  }, [resource]);

  useEffect(() => { setMsg(""); void load(); }, [load]);

  async function save() {
    if (!sel) return;
    setBusy(true);
    const payload = clean(resource, sel);
    let error: { message: string } | null = null;
    if (resource.singleton) ({ error } = await supabase.from(resource.table).upsert({ ...payload, id: 1 }));
    else if (payload.id) ({ error } = await supabase.from(resource.table).update(payload).eq("id", payload.id));
    else ({ error } = await supabase.from(resource.table).insert(payload));
    setBusy(false);
    setMsg(error ? error.message : "Saved ✓");
    if (!error) await load();
  }

  async function remove() {
    if (!sel?.id || resource.singleton || !confirm("Delete this entry? This cannot be undone.")) return;
    const { error } = await supabase.from(resource.table).delete().eq("id", sel.id);
    setMsg(error ? error.message : "Deleted");
    if (!error) await load();
  }

  const set = (key: string, v: any) => setSel((s) => (s ? { ...s, [key]: v } : s));

  return (
    <div className="editor">
      {!resource.singleton && (
        <aside>
          {!resource.readOnly && <button className="new" onClick={() => setSel(blank(resource, rows.length))}>+ New</button>}
          {rows.map((r) => (
            <button key={r.id} className={sel?.id === r.id ? "row on" : "row"} onClick={() => { setSel({ ...r }); setMsg(""); }}>
              {String(r[resource.titleKey] ?? "(untitled)")}
              {r.published === false && <em> · draft</em>}
            </button>
          ))}
          {!rows.length && <p className="mut">No entries yet.</p>}
        </aside>
      )}
      <div className="form">
        {sel ? (
          <>
            {resource.fields.map((f) => (
              <label key={f.key}>
                <span>{f.label}{f.help && <small> — {f.help}</small>}</span>
                <FieldInput f={f} value={sel[f.key]} onChange={(v) => set(f.key, v)}
                  table={resource.table} disabled={!!resource.readOnly} />
              </label>
            ))}
            <div className="actions">
              {!resource.readOnly && <button className="p" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save"}</button>}
              {!resource.singleton && sel.id && <button className="danger" onClick={remove}>Delete</button>}
              <span className="mut">{msg}</span>
            </div>
          </>
        ) : (
          <p className="mut">Select an entry{resource.readOnly ? "" : " or create a new one"}. {msg}</p>
        )}
      </div>
    </div>
  );
}
