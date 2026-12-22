import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { Project } from "@portfolio/shared";
import { reduced, safeUrl } from "../lib/hooks";

const BARS = [40, 70, 52, 88, 60, 96, 74];
const SWIPE_PX = 90;
const EXIT_MS = 260;

/** Toast-style deck: one card in front, the rest peeking behind; "Show all" fans it out into a list. */
export default function Projects({ items }: { items: Project[] }) {
  const n = items.length;
  const [pos, setPos] = useState(0);
  const [open, setOpen] = useState(false);
  const [exit, setExit] = useState<0 | 1 | -1>(0);
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number } | null>(null);
  const timer = useRef(0);
  const front = pos % n;

  useEffect(() => () => clearTimeout(timer.current), []);

  const next = (dir: 1 | -1 = -1) => {
    if (exit || n < 2) return;
    if (reduced()) return setPos((front + 1) % n);
    setExit(dir);
    timer.current = window.setTimeout(() => { setExit(0); setPos((front + 1) % n); }, EXIT_MS);
  };
  const prev = () => { if (!exit) setPos((front - 1 + n) % n); };
  const toggle = () => {
    if (exit) return;
    setOpen(!open);
    if (open) requestAnimationFrame(() => root.current?.closest("section")?.scrollIntoView({ behavior: "auto" }));
  };

  const onKey = (e: KeyboardEvent) => {
    if (open) return;
    if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
  };

  const down = (e: PointerEvent<HTMLElement>) => {
    if (open || exit || n < 2 || e.button || (e.target as Element).closest("a")) return;
    drag.current = { id: e.pointerId, x: e.clientX };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.classList.add("drag");
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    const dx = e.clientX - drag.current.x;
    e.currentTarget.style.setProperty("--dx", `${dx}px`);
    e.currentTarget.style.setProperty("--rot", `${dx / 40}deg`);
  };
  const up = (e: PointerEvent<HTMLElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    const dx = e.clientX - drag.current.x;
    drag.current = null;
    e.currentTarget.classList.remove("drag");
    e.currentTarget.style.setProperty("--dx", "0px");
    e.currentTarget.style.setProperty("--rot", "0deg");
    if (e.type === "pointerup" && Math.abs(dx) > SWIPE_PX) next(dx > 0 ? 1 : -1);
  };

  return (
    <div ref={root} onKeyDown={onKey} role="group" aria-label="Projects">
      <div className={`pstack ${open ? "list" : "deck"}`}>
      {items.map((p, i) => {
        const d = (i - front + n) % n, isFront = d === 0;
        const live = safeUrl(p.live_url), img = safeUrl(p.image_url);
        return (
          <article
            className={`pc${open && i % 2 ? " flip" : ""}${isFront && exit ? " out" : ""}`}
            style={{ "--i": i, "--d": d, "--x": exit, zIndex: n - d } as CSSProperties}
            key={p.id} aria-labelledby={`p${i}`} inert={!open && !isFront}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          >
            <div className="pc__in">
              <div className="pc__info">
                <p className="pc__meta">{String(i + 1).padStart(2, "0")} · {p.date_label}</p>
                <h3 id={`p${i}`}>{p.name}</h3>
                <p className="sub">{p.stack.slice(0, 2).join(" · ")}</p>
                <p className="desc">{p.bullets.join(". ").replace(/\.\.$/, ".")}</p>
                <ul className="tags">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                {live && (
                  <a className="live" href={live} target="_blank" rel="noopener noreferrer">
                    Visit live site
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
                  </a>
                )}
              </div>
              <div className="stage" aria-hidden="true">
                <div className="mon">
                  <div className="mon__body">
                    <div className="mon__screen">
                      <div className="mon__bar"><i /><i /><i /></div>
                      {img ? <img className="mon__img" src={img} alt="" loading="lazy" /> : (
                        <>
                          <div className="mon__metric"><b>{p.metric_value}</b><span>{p.metric_label}</span></div>
                          <div className="mon__stack">{p.stack.slice(0, 3).map((s) => <span key={s}>{s}</span>)}</div>
                          <div className="mon__bars">{BARS.map((h, k) => <i key={k} style={{ height: `${(h + i * 7) % 60 + 30}%` }} />)}</div>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="mon__neck" /><div className="mon__foot" />
                </div>
              </div>
              <div className="pc__dim" />
            </div>
          </article>
        );
      })}
      </div>
      {n > 1 && (
        <div className="pctl">
          {!open && (
            <>
              <button className="pbtn" aria-label="Previous project" onClick={prev}>←</button>
              <span className="pcount" aria-live="polite"><span className="sr">{items[front].name}, </span>{front + 1} of {n}</span>
              <button className="pbtn" aria-label="Next project" onClick={() => next()}>→</button>
            </>
          )}
          <button className="btn" aria-expanded={open} onClick={toggle}>{open ? "Stack projects" : "Show all projects"}</button>
        </div>
      )}
    </div>
  );
}
