import { useState, type FormEvent } from "react";
import type { Profile } from "@portfolio/shared";
import { supabase } from "../lib/supabase";
import { safeUrl } from "../lib/hooks";

export default function Contact({ p }: { p: Profile | null }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    if (f.get("website_url")) { form.reset(); return setState("sent"); } // honeypot: bots fill hidden field
    setState("sending");
    const { error } = await supabase.from("messages").insert({
      name: String(f.get("name") ?? "").trim(),
      email: String(f.get("email") ?? "").trim(),
      body: String(f.get("body") ?? "").trim(),
    });
    if (error) return setState("error");
    form.reset();
    setState("sent");
  }

  const rows: [string, string, string, string][] = [];
  if (p?.email) rows.push(["✉️", "Email", p.email, `mailto:${p.email}`]);
  if (p?.phone) rows.push(["📞", "Phone", p.phone, `tel:${p.phone.replace(/[^+\d]/g, "")}`]);
  if (safeUrl(p?.github_url)) rows.push(["💻", "GitHub", p!.github_url.replace(/^https?:\/\//, ""), p!.github_url]);
  if (safeUrl(p?.linkedin_url)) rows.push(["🔗", "LinkedIn", p!.linkedin_url.replace(/^https?:\/\//, ""), p!.linkedin_url]);

  return (
    <div className="cgrid2">
      <div className="glass reveal">
        <h3>Reach me</h3>
        {rows.map(([ic, label, text, href]) => (
          <a className="crow" href={href} key={label} rel="noopener noreferrer">
            <i>{ic}</i><div><b>{label}</b>{text}</div>
          </a>
        ))}
        {p?.website && <div className="crow"><i>🌐</i><div><b>Website</b>{p.website}</div></div>}
      </div>
      <form className="neo reveal d1" onSubmit={onSubmit}>
        <h3>Send a message</h3>
        <input name="name" placeholder="Your name" required maxLength={120} autoComplete="name" />
        <input name="email" type="email" placeholder="Your email" required maxLength={254} autoComplete="email" />
        <textarea name="body" placeholder="What would you like to build?" required maxLength={5000} />
        <input name="website_url" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
        <button className="btn p" type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Sending…" : "Send message ✉️"}
        </button>
        <p className={`formnote ${state}`} role="status">
          {state === "sent" && "Thanks, your message is in my inbox."}
          {state === "error" && "Could not send right now. Please email me instead."}
        </p>
      </form>
    </div>
  );
}
