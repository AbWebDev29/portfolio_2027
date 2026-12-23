import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import { resources } from "./resources";

interface Msg { id: string; name: string; email: string; body: string; created_at: string }
const SITE = (import.meta.env.VITE_SITE_URL as string | undefined) ?? "http://localhost:5173";

export default function Overview({ go }: { go: (table: string) => void }) {
  const [counts, setCounts] = useState<Record<string, number | null>>({});
  const [msgs, setMsgs] = useState<Msg[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    resources.forEach(async (r) => {
      const { count } = await supabase.from(r.table).select("*", { count: "exact", head: true });
      setCounts((c) => ({ ...c, [r.table]: count ?? null }));
    });
    supabase.from("messages").select("*").order("created_at", { ascending: false }).limit(3)
      .then(({ data, error }) => {
        if (error) { console.error(error); setFailed(true); } else setMsgs((data ?? []) as Msg[]);
      });
  }, []);

  return (
    <>
      <p className="mut">
        Edit content here; the public site updates on its next page load.{" "}
        <a href={SITE} target="_blank" rel="noopener noreferrer">Open site ↗</a>
      </p>
      <div className="cards">
        {resources.filter((r) => !r.singleton).map((r) => (
          <button key={r.table} className="stat" onClick={() => go(r.table)}>
            <span className="ico">{r.icon}</span>
            <b>{counts[r.table] ?? "–"}</b>
            <span>{r.label}</span>
          </button>
        ))}
        <button className="stat" onClick={() => go("profile")}>
          <span className="ico">👤</span><b>1</b><span>Profile &amp; hero</span>
        </button>
      </div>
      <h3>Latest messages</h3>
      {failed ? <p className="err">Could not load messages. Reload the page to try again.</p>
        : !msgs ? <p className="mut">Loading…</p>
        : msgs.length === 0 && <p className="mut">No messages yet.</p>}
      {msgs?.map((m) => (
        <div className="msg" key={m.id}>
          <div><strong>{m.name}</strong> · <a href={`mailto:${m.email}`}>{m.email}</a> <small>{new Date(m.created_at).toLocaleString()}</small></div>
          <p>{m.body}</p>
        </div>
      ))}
    </>
  );
}
