import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase";
import { friendlyError } from "./lib/errors";
import type { Field, Resource } from "./resources";
import SkillsInput from "./SkillsInput";

type Row = Record<string, any>;

function blank(r: Resource, count: number): Row {
  const o: Row = {};
  for (const f of r.fields) {
    if (f.logosKey) o[f.logosKey] = {};
    o[f.key] =
      f.type === "list" || f.type === "skills" ? [] :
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
    if (f.logosKey) out[f.logosKey] = row[f.logosKey] ?? {};
    out[f.key] = f.type === "list" || f.type === "skills"
      ? (v as string[]).map((s) => s.trim()).filter(Boolean)
      : typeof v === "string" ? v.trim() : v;
  }
  if (row.id !== undefined) out.id = row.id;
  return out;
}

function validate(r: Resource, row: Row): string | null {
  for (const f of r.fields) {
    const v = row[f.key];
    if (f.required && !String(v ?? "").trim()) return `${f.label} is required`;
    if ((f.type === "url" || f.type === "image") && v && !/^https?:\/\//i.test(String(v))) {
      return `${f.label} must start with http:// or https://`;
    }
  }
  return null;
}

/** Downscale to <=1600px and re-encode as WebP; falls back to the original if not smaller. */
async function optimize(file: File): Promise<File> {
  if (file.type === "image/gif") return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    c.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}

function FieldInput({ f, value, onChange, table, disabled }: {
  f: Field; value: any; onChange: (v: any) => void; table: string; disabled: boolean;
}) {
  const [up, setUp] = useState(false);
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
        <div className="imgfield">
          <input value={value ?? ""} disabled={disabled} placeholder="https://… or upload below" onChange={(e) => onChange(e.target.value)} />
          {!disabled && (
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={up} onChange={async (e) => {
              const picked = e.target.files?.[0];
              if (!picked) return;
              setUp(true);
              const file = await optimize(picked);
              if (file.size > 5 * 1024 * 1024) { setUp(false); return alert("Image is still over 5 MB after compression. Use a smaller image."); }
              const path = `${table}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
              const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
              setUp(false);
              if (error) return alert(friendlyError(error));
              onChange(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
            }} />
          )}
          {up && <small className="mut">Uploading…</small>}
          {value && <img className="thumb" src={value} alt="" />}
        </div>
      );
    case "url":
      return <input type="url" value={value ?? ""} disabled={disabled} placeholder="https://" onChange={(e) => onChange(e.target.value)} />;
    default:
      return <input value={value ?? ""} disabled={disabled} onChange={(e) => onChange(e.target.value)} />;
  }
}

export default function ResourceEditor({ resource }: { resource: Resource }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [sel, setSel] = useState<Row | null>(null);
  const [orig, setOrig] = useState("");
  const [msg, setMsg] = useState<{ t: string; bad?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [q, setQ] = useState("");

  const flash = (t: string, bad = false) => {
    setMsg({ t, bad });
    if (!bad) setTimeout(() => setMsg((m) => (m?.t === t ? null : m)), 2500);
  };
  const open = (r: Row | null) => { setSel(r); setOrig(JSON.stringify(r ? clean(resource, r) : null)); };

  const load = useCallback(async (keepId?: string) => {
    const base = supabase.from(resource.table).select("*");
    const query = resource.singleton
      ? base.eq("id", 1)
      : resource.orderBy === "created_at"
        ? base.order("created_at", { ascending: false }).limit(200)
        : base.order("sort_order");
    const { data, error } = await query;
    setStatus((s) => (!error ? "ready" : s === "ready" ? s : "failed"));
    if (error) return flash(friendlyError(error), true);
    const list = (data ?? []) as Row[];
    setRows(list);
    if (resource.singleton) open(list[0] ?? { ...blank(resource, 0), id: 1 });
    else open(keepId ? list.find((r) => r.id === keepId) ?? null : null);
  }, [resource]); // eslint-disable-line

  useEffect(() => { setMsg(null); void load(); }, [load]);

  const dirty = sel ? JSON.stringify(clean(resource, sel)) !== orig : false;
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", h);
    return () => removeEventListener("beforeunload", h);
  }, [dirty]);

  async function save() {
    if (!sel) return;
    const payload = clean(resource, sel);
    const problem = validate(resource, payload);
    if (problem) return flash(problem, true);
    setBusy(true);
    let error: { message: string; code?: string } | null = null;
    let id: string | undefined = payload.id;
    if (resource.singleton) ({ error } = await supabase.from(resource.table).upsert({ ...payload, id: 1 }));
    else if (payload.id) ({ error } = await supabase.from(resource.table).update(payload).eq("id", payload.id));
    else {
      const res = await supabase.from(resource.table).insert(payload).select("id").single();
      error = res.error; id = (res.data as Row | null)?.id;
    }
    setBusy(false);
    if (error) return flash(friendlyError(error), true);
    flash("Saved ✓");
    await load(id);
  }

  async function remove() {
    if (!sel?.id || resource.singleton || !confirm("Delete this entry? This cannot be undone.")) return;
    setBusy(true);
    const { error } = await supabase.from(resource.table).delete().eq("id", sel.id);
    setBusy(false);
    if (error) return flash(friendlyError(error), true);
    flash("Deleted");
    await load();
  }

  async function duplicate() {
    if (!sel) return;
    const copy = { ...clean(resource, sel) };
    delete copy.id;
    const nameKey = resource.titleKey;
    copy[nameKey] = `${copy[nameKey]} (copy)`;
    if ("sort_order" in copy) copy.sort_order = rows.length + 1;
    if ("published" in copy) copy.published = false;
    setBusy(true);
    const { data, error } = await supabase.from(resource.table).insert(copy).select("id").single();
    setBusy(false);
    if (error) return flash(friendlyError(error), true);
    flash("Duplicated as draft ✓");
    await load((data as Row).id);
  }

  async function move(i: number, d: -1 | 1) {
    const a = rows[i], b = rows[i + d];
    if (!a || !b) return;
    const aOrder = i + d + 1, bOrder = i + 1;
    // Optimistic: swap in the UI now, roll back by reloading if the save fails.
    const next = [...rows];
    next[i] = { ...b, sort_order: bOrder };
    next[i + d] = { ...a, sort_order: aOrder };
    setRows(next);
    const patch = (id: string, order: number) => {
      if (sel?.id !== id) return;
      setSel((s) => (s ? { ...s, sort_order: order } : s));
      setOrig((o) => { const p = JSON.parse(o); if (p) p.sort_order = order; return JSON.stringify(p); });
    };
    patch(a.id, aOrder); patch(b.id, bOrder);
    const [ra, rb] = await Promise.all([
      supabase.from(resource.table).update({ sort_order: aOrder }).eq("id", a.id),
      supabase.from(resource.table).update({ sort_order: bOrder }).eq("id", b.id),
    ]);
    const err = ra.error ?? rb.error;
    if (err) { flash(friendlyError(err), true); await load(sel?.id); }
  }

  const set = (key: string, v: any) => setSel((s) => (s ? { ...s, [key]: v } : s));
  const reorderable = !resource.singleton && !resource.readOnly && resource.orderBy !== "created_at";
  const shown = useMemo(
    () => rows.map((r, i) => ({ r, i })).filter(({ r }) => String(r[resource.titleKey] ?? "").toLowerCase().includes(q.toLowerCase())),
    [rows, q, resource.titleKey],
  );

  return (
    <div className={`editor${resource.singleton ? " single" : ""}`}>
      {!resource.singleton && (
        <aside>
          {!resource.readOnly && <button className="new" onClick={() => open(blank(resource, rows.length))}>+ New</button>}
          {rows.length > 6 && <input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />}
          {shown.map(({ r, i }) => (
            <div key={r.id} className={`rowwrap${sel?.id === r.id ? " on" : ""}`}>
              <button className="row" onClick={() => { open({ ...r }); setMsg(null); }}>
                {String(r[resource.titleKey] ?? "(untitled)")}
                {r.published === false && <em> · draft</em>}
              </button>
              {reorderable && !q && (
                <span className="mv">
                  <button aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                  <button aria-label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>↓</button>
                </span>
              )}
            </div>
          ))}
          {status === "loading" && <p className="mut">Loading…</p>}
          {status === "ready" && !rows.length && <p className="mut">No entries yet.</p>}
        </aside>
      )}
      <div className="form">
        {sel ? (
          <>
            {resource.fields.map((f) => f.logosKey ? (
              // Not a <label>: a click inside one would press its first button.
              <div key={f.key} className="field">
                <span>{f.label}{f.help && <small> — {f.help}</small>}</span>
                <SkillsInput key={sel.id ?? "new"} skills={sel[f.key] ?? []} logos={sel[f.logosKey] ?? {}}
                  onChange={(skills, logos) => setSel((s) => (s ? { ...s, [f.key]: skills, [f.logosKey!]: logos } : s))} />
              </div>
            ) : (
              <label key={f.key} className={f.type === "bool" ? "inline" : ""}>
                <span>{f.label}{f.required && " *"}{f.help && <small> — {f.help}</small>}</span>
                <FieldInput f={f} value={sel[f.key]} onChange={(v) => set(f.key, v)}
                  table={resource.table} disabled={!!resource.readOnly} />
              </label>
            ))}
            <div className="actions">
              {!resource.readOnly && <button className="p" onClick={save} disabled={busy || (!dirty && !!sel.id)}>{busy ? "Saving…" : "Save"}</button>}
              {!resource.readOnly && !resource.singleton && sel.id && <button onClick={duplicate} disabled={busy}>Duplicate</button>}
              {!resource.singleton && sel.id && <button className="danger" onClick={remove} disabled={busy}>Delete</button>}
              {dirty && <span className="mut">Unsaved changes</span>}
              {msg && <span className={msg.bad ? "err" : "ok"}>{msg.t}</span>}
            </div>
          </>
        ) : (
          <p className="mut">
            {status === "loading" ? "Loading…"
              : status === "failed" ? <button onClick={() => { setMsg(null); setStatus("loading"); void load(); }}>Try again</button>
              : `Select an entry${resource.readOnly ? "" : " or create a new one"}.`}
            {msg && <span className={msg.bad ? "err" : "ok"}> {msg.t}</span>}
          </p>
        )}
      </div>
    </div>
  );
}
