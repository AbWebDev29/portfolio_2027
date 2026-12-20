import { useState, type FormEvent, type ReactNode } from "react";
import type { Content, TimelineEntry, TimelineKind } from "@portfolio/shared";
import { supabase } from "./lib/supabase";
import { useContent } from "./lib/useContent";

const safeUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : null);

const NAV = ["about", "skills", "education", "experience", "leadership", "projects", "certs", "contact"] as const;
const LABEL: Record<(typeof NAV)[number], string> = {
  about: "About", skills: "Skills", education: "Education", experience: "Experience",
  leadership: "Leadership", projects: "Projects", certs: "Certifications", contact: "Contact",
};

function Section({ id, kicker, title, children }: { id: string; kicker: string; title: string; children: ReactNode }) {
  return (
    <section id={id}>
      <div className="wrap">
        <div className="kick">{kicker}</div>
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  );
}

function Timeline({ items, kind }: { items: TimelineEntry[]; kind: TimelineKind }) {
  const rows = items.filter((i) => i.kind === kind);
  if (!rows.length) return <p className="mut">Nothing here yet.</p>;
  return (
    <div className="tl">
      {rows.map((t) => (
        <article className="card" key={t.id}>
          <small>{t.date_label}</small>
          <h3>{t.title}</h3>
          <div className="co">{t.org}</div>
          <ul>{t.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul>
        </article>
      ))}
    </div>
  );
}

function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    const { error } = await supabase.from("messages").insert({
      name: String(f.get("name") ?? "").trim(),
      email: String(f.get("email") ?? "").trim(),
      body: String(f.get("body") ?? "").trim(),
    });
    if (error) return setState("error");
    e.currentTarget.reset();
    setState("sent");
  }
  return (
    <form className="card" onSubmit={onSubmit}>
      <h3>Send a message</h3>
      <input name="name" placeholder="Your name" required maxLength={120} />
      <input name="email" type="email" placeholder="Your email" required maxLength={254} />
      <textarea name="body" placeholder="What would you like to build?" required maxLength={5000} />
      <button className="btn p" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
      {state === "sent" && <p className="mut">Thanks, message received.</p>}
      {state === "error" && <p className="err">Could not send. Try email instead.</p>}
    </form>
  );
}

function Page({ c }: { c: Content }) {
  const p = c.profile;
  return (
    <>
      <nav>
        <a className="logo" href="#top">anvi<span>.</span>dev</a>
        <div className="links">
          {NAV.map((n) => <a key={n} href={`#${n}`}>{LABEL[n]}</a>)}
        </div>
      </nav>

      <header className="hero" id="top">
        <div className="wrap">
          {p?.open_to_text && <span className="badge"><b />{p.open_to_text}</span>}
          <h1>Hi, I’m<br /><em>{p?.name ?? "Anvi Bansal"}</em></h1>
          {p && p.roles.length > 0 && <div className="role">{p.roles.join(" · ")}</div>}
          {p?.hero_blurb && <p className="lead">{p.hero_blurb}</p>}
          <div className="btns">
            <a className="btn p" href="#projects">View projects →</a>
            <a className="btn" href="#contact">Let’s talk</a>
          </div>
        </div>
      </header>

      <Section id="about" kicker="About" title="The short story">
        <div className="card"><p className="summary">{p?.summary}</p></div>
        <h3 className="sub">Relevant coursework</h3>
        <div className="chips">{c.courses.map((x) => <span className="chip" key={x.id}>{x.name}</span>)}</div>
      </Section>

      <Section id="skills" kicker="Toolbox" title="Skills summary">
        <div className="grid">
          {c.skillGroups.map((g) => (
            <div className="card" key={g.id}>
              <h3>{g.icon} {g.name}</h3>
              <div className="chips">{g.skills.map((s) => <span className="chip" key={s}>{s}</span>)}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="education" kicker="Education" title="Where I study"><Timeline items={c.timeline} kind="education" /></Section>
      <Section id="experience" kicker="Work" title="Experience"><Timeline items={c.timeline} kind="experience" /></Section>
      <Section id="leadership" kicker="Leadership & volunteering" title="Leadership"><Timeline items={c.timeline} kind="leadership" /></Section>

      <Section id="projects" kicker="Selected work" title="Things I’ve built">
        <div className="pstack">
          {c.projects.map((pr, i) => {
            const url = safeUrl(pr.live_url);
            return (
              <article className="card project" key={pr.id}>
                <div>
                  <p className="meta">{String(i + 1).padStart(2, "0")} · {pr.date_label}</p>
                  <h3>{pr.name}</h3>
                  <ul>{pr.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>
                  <ul className="tags">{pr.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                  {url && <a className="btn p" href={url} target="_blank" rel="noopener noreferrer">Visit live site ↗</a>}
                </div>
                <div className="metric">
                  {pr.image_url && safeUrl(pr.image_url)
                    ? <img src={pr.image_url} alt={`${pr.name} preview`} loading="lazy" />
                    : <><b>{pr.metric_value}</b><span>{pr.metric_label}</span></>}
                </div>
              </article>
            );
          })}
        </div>
      </Section>

      <Section id="certs" kicker="Learning" title="Licenses & certifications">
        <div className="grid">
          {c.certifications.map((ce) => {
            const link = safeUrl(ce.credential_url);
            return (
              <figure className="card cert" key={ce.id}>
                {ce.image_url && safeUrl(ce.image_url)
                  ? <img src={ce.image_url} alt={ce.title} loading="lazy" />
                  : <div className="ico">{ce.icon}</div>}
                <h3>{ce.title}</h3>
                <small>{ce.issuer}</small>
                <p className="mut">{ce.description}</p>
                {link && <a href={link} target="_blank" rel="noopener noreferrer">Verify ↗</a>}
              </figure>
            );
          })}
        </div>
      </Section>

      <Section id="contact" kicker="Say hello" title="Let’s build something">
        <div className="grid2">
          <div className="card">
            <h3>Reach me</h3>
            {p?.email && <p><a href={`mailto:${p.email}`}>{p.email}</a></p>}
            {p?.phone && <p><a href={`tel:${p.phone.replace(/[^+\d]/g, "")}`}>{p.phone}</a></p>}
            {p?.github_url && safeUrl(p.github_url) && <p><a href={p.github_url} rel="noopener noreferrer">GitHub</a></p>}
            {p?.linkedin_url && safeUrl(p.linkedin_url) && <p><a href={p.linkedin_url} rel="noopener noreferrer">LinkedIn</a></p>}
          </div>
          <ContactForm />
        </div>
      </Section>

      <footer>© {new Date().getFullYear()} {p?.name ?? "Anvi Bansal"}</footer>
    </>
  );
}

export default function App() {
  const { data, error, loading } = useContent();
  if (loading) return <p className="status">Loading…</p>;
  if (error || !data) return <p className="status err">Could not load content: {error}</p>;
  return <Page c={data} />;
}
