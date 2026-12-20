import { useState, type FormEvent } from "react";
import { supabase } from "./lib/supabase";

export default function Login() {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get("email")),
      password: String(f.get("password")),
    });
    setBusy(false);
    if (error) setErr("Sign in failed. Check your email and password.");
  }
  return (
    <form className="login" onSubmit={onSubmit}>
      <h1>Admin sign in</h1>
      <input name="email" type="email" placeholder="Email" autoComplete="username" required />
      <input name="password" type="password" placeholder="Password" autoComplete="current-password" required />
      <button disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      {err && <p className="err">{err}</p>}
    </form>
  );
}
