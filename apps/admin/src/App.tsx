import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";
import Login from "./Login";
import ResourceEditor from "./ResourceEditor";
import { resources } from "./resources";

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState(resources[0].table);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return setIsAdmin(null);
    supabase.from("admins").select("user_id").eq("user_id", session.user.id).maybeSingle()
      .then(({ data }) => setIsAdmin(!!data));
  }, [session]);

  if (session === undefined) return <p className="status">Loading…</p>;
  if (!session) return <Login />;
  if (isAdmin === null) return <p className="status">Checking access…</p>;
  if (!isAdmin) {
    return (
      <p className="status">
        This account is not an admin. <button onClick={() => supabase.auth.signOut()}>Sign out</button>
      </p>
    );
  }

  const current = resources.find((r) => r.table === tab) ?? resources[0];
  return (
    <>
      <header className="top">
        <strong>Portfolio admin</strong>
        <nav>
          {resources.map((r) => (
            <button key={r.table} className={r.table === tab ? "on" : ""} onClick={() => setTab(r.table)}>{r.label}</button>
          ))}
        </nav>
        <button onClick={() => supabase.auth.signOut()}>Sign out</button>
      </header>
      <main><h2>{current.label}</h2><ResourceEditor key={current.table} resource={current} /></main>
    </>
  );
}
