import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { TimelineEntry, TimelineKind } from "@portfolio/shared";

const MONTH = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/i;

/** Start month and year from a free-text range such as "May – Aug 2025". */
function start(label: string) {
  const month = label.match(MONTH)?.[1], year = label.match(/\b(19|20)\d{2}\b/)?.[0];
  return { month, year: year ?? label };
}

const line = (k: number) => ({ "--k": k }) as CSSProperties;

/* Flat drawings for the side opposite the text; colours come from the theme. */
const ART: Record<string, ReactNode> = {
  cap: <><path className="a" d="M30 82 100 52l70 30-70 30Z" /><path className="b" d="M62 100v30c0 10 17 18 38 18s38-8 38-18v-30l-38 16Z" /><path className="s" d="M162 86v40" /><circle className="a" cx="162" cy="132" r="8" /></>,
  code: <><rect className="p" x="34" y="48" width="132" height="100" rx="10" /><path className="a" d="M34 58c0-6 4-10 10-10h112c6 0 10 4 10 10v12H34Z" /><path className="s" d="m78 90-20 18 20 18m44-36 20 18-20 18m-14-44-16 52" /></>,
  flow: <><rect className="a" x="30" y="54" width="52" height="40" rx="8" /><rect className="b" x="118" y="54" width="52" height="40" rx="8" /><rect className="a" x="74" y="118" width="52" height="40" rx="8" /><path className="s" d="M82 74h36m26 20v12c0 20-10 32-18 32M56 94v12c0 20 10 32 18 32" /></>,
  shield: <><path className="a" d="M100 38 154 58v40c0 34-24 58-54 68-30-10-54-34-54-68V58Z" /><path className="p" d="M100 54 140 69v30c0 24-17 42-40 51-23-9-40-27-40-51V69Z" /><path className="s" d="m80 100 15 15 28-30" /></>,
  team: <><circle className="a" cx="100" cy="72" r="22" /><path className="a" d="M62 146c0-26 17-42 38-42s38 16 38 42Z" /><circle className="b" cx="48" cy="92" r="16" /><path className="b" d="M22 146c0-20 11-30 26-30 8 0 15 3 19 9-7 6-11 13-12 21Z" /><circle className="b" cx="152" cy="92" r="16" /><path className="b" d="M178 146c0-20-11-30-26-30-8 0-15 3-19 9 7 6 11 13 12 21Z" /></>,
  plan: <><rect className="p" x="48" y="44" width="104" height="124" rx="10" /><rect className="a" x="76" y="34" width="48" height="22" rx="6" /><path className="s" d="m64 84 8 8 14-16m-22 42 8 8 14-16M100 88h34m-34 34h34" /><circle className="b" cx="148" cy="152" r="22" /><path className="s" d="m138 152 7 7 13-14" /></>,
};
const SETS: Record<TimelineKind, (keyof typeof ART)[]> = {
  education: ["cap"], experience: ["code", "flow", "shield"], leadership: ["team", "plan"],
};

export default function Timeline({ items }: { items: TimelineEntry[] }) {
  const root = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      // Replays on the next scroll down: reset only once the item has dropped back below the screen.
      (es) => es.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("up");
        else if (e.boundingClientRect.top > 0) e.target.classList.remove("up");
      }),
      { rootMargin: "0px 0px -18% 0px" },
    );
    root.current?.querySelectorAll("li.tr").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items.map((s) => s.id).join()]); // eslint-disable-line

  return (
    <ol className="tl" ref={root}>
      {items.map((s, i) => {
        const { month, year } = start(s.date_label), set = SETS[s.kind];
        return (
          <li className={`tr${i % 2 ? " flip" : ""}`} key={s.id}>
            <div className="tdate" aria-hidden="true">{month && <span>{month}</span>}<b>{year}</b></div>
            <div className="ttext">
              <h3 style={line(1)}>{s.title}</h3>
              <p className="org" style={line(2)}>{s.org}</p>
              <p className="when" style={line(3)}>{s.date_label}</p>
              <ul>{s.bullets.map((b, j) => <li key={j} style={line(4 + j)}>{b}</li>)}</ul>
            </div>
            <div className="tart" aria-hidden="true">
              <svg viewBox="0 0 200 200"><circle className="halo" cx="100" cy="100" r="96" />{ART[set[i % set.length]]}</svg>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
