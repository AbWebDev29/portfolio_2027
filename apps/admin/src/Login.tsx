import { useState, type FormEvent } from "react";
import { supabase } from "./lib/supabase";

export default function Login() {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setErr("");
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get("email")),
      password: String(f.get("password")),
    });
    setBusy(false);
    if (!error) return;
    if (error.status === 429) setErr("Too many attempts. Wait a few minutes, then try again.");
    else if (error.code === "invalid_credentials") setErr("Sign in failed. Check your email and password.");
    else { console.error(error); setErr("Could not sign in right now. Check your connection and try again."); }
  }
  return (
    <form className="login" onSubmit={onSubmit}>
      <h1>Admin sign in</h1>
      <input name="email" type="email" placeholder="Email" autoComplete="username" required />
      <input name="password" type="password" placeholder="Password" autoComplete="current-password" required />
      <button disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      {err && <p className="err" role="alert">{err}</p>}
    </form>
  );
}
