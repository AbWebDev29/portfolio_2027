import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";
import Login from "./Login";
import Overview from "./Overview";
import ResourceEditor from "./ResourceEditor";
import { resources } from "./resources";

const HOME = "overview";

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [tab, setTab] = useState(HOME);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session)).catch(() => setSession(null));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return setIsAdmin(null);
    setFailed(false);
    supabase.from("admins").select("user_id").eq("user_id", session.user.id).maybeSingle()
      .then(({ data, error }) => {
        // A failed check says nothing about access, so never report it as "not an admin".
        if (error) { console.error(error); setFailed(true); } else setIsAdmin(!!data);
      });
  }, [session, attempt]);

  if (session === undefined) return <p className="status">Loading…</p>;
  if (!session) return <Login />;
  if (isAdmin === null && failed) {
    return (
      <p className="status">
        Could not check your access. Check your connection.{" "}
        <button onClick={() => setAttempt((n) => n + 1)}>Try again</button>{" "}
        <button onClick={() => supabase.auth.signOut()}>Sign out</button>
      </p>
    );
  }
  if (isAdmin === null) return <p className="status">Checking access…</p>;
  if (!isAdmin) {
    return (
      <p className="status">
        This account is not an admin ({session.user.email}).{" "}
        <button onClick={() => supabase.auth.signOut()}>Sign out</button>
      </p>
    );
  }

  const current = resources.find((r) => r.table === tab);
  return (
    <>
      <header className="top">
        <strong>Portfolio admin</strong>
        <nav>
          <button className={tab === HOME ? "on" : ""} onClick={() => setTab(HOME)}>Overview</button>
          {resources.map((r) => (
            <button key={r.table} className={r.table === tab ? "on" : ""} onClick={() => setTab(r.table)}>{r.icon} {r.label}</button>
          ))}
        </nav>
        <button onClick={() => supabase.auth.signOut()}>Sign out</button>
      </header>
      <main>
        <h2>{current ? current.label : "Overview"}</h2>
        {current ? <ResourceEditor key={current.table} resource={current} /> : <Overview go={setTab} />}
      </main>
    </>
  );
}
