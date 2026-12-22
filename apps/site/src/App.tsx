import type { ReactNode } from "react";
import type { Content, TimelineKind } from "@portfolio/shared";
import { safeUrl, useReveal, useScrollProgress, useScrollSpy, useTyper } from "./lib/hooks";
import { useContent } from "./lib/useContent";
import ChipNav from "./components/ChipNav";
import KineticRoles from "./components/KineticRoles";
import Tilt from "./components/Tilt";
import ThemeToggle from "./components/ThemeToggle";
import Marquee from "./components/Marquee";
import Orbit from "./components/Orbit";
import Skills from "./components/Skills";
import Timeline from "./components/Timeline";
import Projects from "./components/Projects";
import Certs from "./components/Certs";
import Contact from "./components/Contact";

function Section({ id, kicker, title, intro, children }: {
  id: string; kicker: string; title: ReactNode; intro?: string; children: ReactNode;
}) {
  return (
    <section id={id}>
      <div className="wrap">
        <div className="sechead reveal">
          <div className="kick">{kicker}</div>
          <h2>{title}</h2>
          {intro && <p className="intro">{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}

const Icon = {
  github: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" /></svg>,
  linkedin: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>,
  mail: <svg className="s" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>,
};

const SECTION_META: Record<TimelineKind, { id: string; kicker: string; title: ReactNode; intro?: string }> = {
  education: { id: "education", kicker: "Education", title: <>Where I <em>study</em></>, intro: "Scroll down: the line fills and the climber moves from stage to stage." },
  experience: { id: "experience", kicker: "Work", title: <em>Experience</em> },
  leadership: { id: "leadership", kicker: "Leadership & volunteering", title: <em>Leadership</em> },
};
const LABEL: Record<string, string> = {
  about: "About", skills: "Skills", education: "Education", experience: "Experience",
  leadership: "Leadership", projects: "Projects", certs: "Certifications", contact: "Contact",
};

function Page({ c }: { c: Content }) {
  const p = c.profile;
  const roles = p?.roles ?? [];
  const role = useTyper(roles);
  const kinds = (["education", "experience", "leadership"] as TimelineKind[]).filter((k) => c.timeline.some((t) => t.kind === k));
  const ids = [
    "about",
    ...(c.skillGroups.length ? ["skills"] : []),
    ...kinds,
    ...(c.projects.length ? ["projects"] : []),
    ...(c.certifications.length ? ["certs"] : []),
    "contact",
  ];
  const active = useScrollSpy(ids);
  const showTop = useScrollProgress();
  useReveal(c);

  const skillChips = c.skillGroups.flatMap((g) => g.skills);
  const gh = safeUrl(p?.github_url), li = safeUrl(p?.linkedin_url);

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <div className="bar" aria-hidden="true" />

      <nav>
        <div className="navin">
          <a className="logo" href="#top">anvi<span>.</span>dev</a>
          <ChipNav items={ids.map((id) => ({ id, label: LABEL[id] }))} active={active} />
          <ThemeToggle />
        </div>
      </nav>

      <header className="hero" id="top">
        <KineticRoles roles={roles} active={role.index} />
        <div className="wrap hgrid seq">
          {p?.open_to_text && <span className="badge"><b />{p.open_to_text}</span>}
          <h1><span className="ln"><span>Hi, I’m</span></span> <span className="ln"><span><em>{p?.name || "Anvi Bansal"}</em></span></span></h1>
          <p className="sr">{roles.join(", ")}</p>
          <div className="role" aria-hidden="true">{role.text}</div>
          {p?.hero_blurb && <p className="lead">{p.hero_blurb}</p>}
          <div className="btns">
            <a className="btn p" href="#projects">View projects →</a>
            <a className="btn" href="#contact">Let’s talk</a>
          </div>
          <div className="socials">
            {gh && <a href={gh} aria-label="GitHub" rel="noopener noreferrer">{Icon.github}</a>}
            {li && <a href={li} aria-label="LinkedIn" rel="noopener noreferrer">{Icon.linkedin}</a>}
            {p?.email && <a href={`mailto:${p.email}`} aria-label="Email">{Icon.mail}</a>}
          </div>
        </div>
        <div className="scrollhint" aria-hidden="true"><i />Scroll</div>
      </header>

      {skillChips.length > 0 && (
        <section id="skills-strip" className="strip" aria-hidden="true">
          <Orbit skills={skillChips} />
        </section>
      )}

      <Section id="about" kicker="About" title={<>The short <em>story</em></>}>
        <div className="bento">
          <Tilt className="neo b-main reveal"><p>{p?.summary}</p></Tilt>
          {c.courses.length > 0 && (
            <div className="neo b-course reveal">
              <h3>Relevant coursework</h3>
              {[0, 1].map((r) => {
                const half = c.courses.filter((_, i) => i % 2 === r);
                if (!half.length) return null;
                // Listed twice so one loop stays wider than the card and keeps scrolling.
                const chips = [...half, ...half].map((x, k) => <span key={k}>{x.name}</span>);
                return <Marquee key={r} items={chips} speed={r ? 0.4 : 0.5} dir={r ? -1 : 1} />;
              })}
            </div>
          )}
        </div>
      </Section>

      {c.skillGroups.length > 0 && (
        <Section id="skills" kicker="Toolbox" title={<>Skills <em>summary</em></>}>
          <div className="reveal"><Skills groups={c.skillGroups} /></div>
        </Section>
      )}

      {kinds.map((k) => {
        const m = SECTION_META[k];
        return (
          <Section key={k} id={m.id} kicker={m.kicker} title={m.title} intro={m.intro}>
            <Timeline items={c.timeline.filter((t) => t.kind === k)} />
          </Section>
        );
      })}

      {c.projects.length > 0 && (
        <section id="projects">
          <div className="wrap">
            <div className="sechead reveal"><div className="kick">Selected work</div><h2>Things I’ve <em>built</em></h2></div>
            <Projects items={c.projects} />
          </div>
        </section>
      )}

      {c.certifications.length > 0 && (
        <Section id="certs" kicker="Learning" title={<>Licenses &amp; <em>certifications</em></>}>
          <Certs items={c.certifications} />
        </Section>
      )}

      <Section id="contact" kicker="Say hello" title={<>Let’s build <em>something</em></>}>
        <Contact p={p} />
      </Section>

      <footer>© {new Date().getFullYear()} {p?.name || "Anvi Bansal"} · Crafted with care</footer>
      <button className={`top${showTop ? " show" : ""}`} aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: "smooth" })}>↑</button>
    </>
  );
}

function Skeleton() {
  return (
    <div className="skel" role="status" aria-busy="true" aria-label="Loading">
      <div className="wrap">
        <div className="sk sk-badge" />
        <div className="sk sk-title" />
        <div className="sk sk-line" />
        <div className="sk sk-line short" />
        <div className="skel-cards"><div className="sk sk-card" /><div className="sk sk-card" /><div className="sk sk-card" /></div>
      </div>
    </div>
  );
}

export default function App() {
  const { data, error, loading, retry } = useContent();
  if (loading) return <Skeleton />;
  if (error || !data) {
    return (
      <div className="status">
        <p className="err">Could not load content: {error}</p>
        <button className="btn" onClick={retry}>Try again</button>
      </div>
    );
  }
  return <Page c={data} />;
}
