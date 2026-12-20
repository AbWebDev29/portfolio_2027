import { useEffect, useRef } from "react";
import type { TimelineEntry, TimelineKind } from "@portfolio/shared";
import { clamp } from "../lib/hooks";
import Tilt from "./Tilt";

const ICON: Record<TimelineKind, string> = { education: "🎓", experience: "💼", leadership: "🌟" };

export default function Timeline({ items }: { items: TimelineEntry[] }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const vt = root.current;
    if (!vt) return;
    const fill = vt.querySelector<HTMLElement>(".vline i")!;
    const man = vt.querySelector<HTMLElement>(".vman")!;
    const cards = [...vt.querySelectorAll<HTMLElement>(".vi")];
    const upd = () => {
      const y = innerHeight * 0.6, r = vt.getBoundingClientRect();
      const p = clamp((y - r.top) / r.height);
      fill.style.height = p * 100 + "%";
      man.style.top = p * 100 + "%";
      cards.forEach((c) => c.classList.toggle("on", c.getBoundingClientRect().top + 40 < y));
    };
    upd();
    addEventListener("scroll", upd, { passive: true });
    addEventListener("resize", upd);
    return () => { removeEventListener("scroll", upd); removeEventListener("resize", upd); };
  }, [items.length]);

  return (
    <div className="vt" ref={root}>
      <div className="vline"><i /></div>
      <span className="vman" aria-hidden="true">🧗</span>
      {items.map((s, i) => (
        <div className={`vi ${i % 2 ? "R" : "L"}`} key={s.id}>
          <span className="vdot" aria-hidden="true">{ICON[s.kind]}</span>
          <Tilt className="neo">
            <small>{s.date_label}</small>
            <h3>{s.title}</h3>
            <div className="co">{s.org}</div>
            <ul>{s.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>
          </Tilt>
        </div>
      ))}
    </div>
  );
}
