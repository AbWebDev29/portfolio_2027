import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { Project } from "@portfolio/shared";
import { clamp, reduced, safeUrl } from "../lib/hooks";

const BARS = [40, 70, 52, 88, 60, 96, 74];
const SWIPE_PX = 70;
const STEP_VH = 0.6; // scroll distance per project, in viewport heights
const NAV_PX = 76;

/** Each card rests for a quarter step either side of its stop, then eases to the next one. */
const settle = (t: number) => {
  const base = Math.floor(t), f = clamp((t - base - 0.25) / 0.5);
  return base + f * f * (3 - 2 * f);
};

/** Toast-style deck pinned while the page scrolls through it; "Show all" fans it out into a list. */
export default function Projects({ items }: { items: Project[] }) {
  const n = items.length;
  const [step, setFront] = useState(0);
  const front = Math.min(step, Math.max(0, n - 1)); // a refetch can shorten the list
  const ids = items.map((p) => p.id).join();
  const [open, setOpen] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const geo = useRef({ step: 1, top: 0 });
  const drag = useRef<{ id: number; x: number } | null>(null);
  const toggled = useRef(false);

  useLayoutEffect(() => {
    const tr = track.current, pn = pin.current;
    if (!tr || !pn || open) return;
    const cards = [...pn.querySelectorAll<HTMLElement>(".pc")];
    const draw = () => {
      const { step, top } = geo.current;
      const raw = clamp((top - tr.getBoundingClientRect().top) / step, 0, n - 1);
      const t = reduced() ? Math.round(raw) : settle(raw);
      cards.forEach((c, i) => {
        c.style.setProperty("--d", String(Math.max(0, i - t)));
        c.style.setProperty("--o", String(clamp(t - i)));
      });
      setFront(Math.round(t));
    };
    const measure = () => {
      const vh = document.documentElement.clientHeight, h = pn.offsetHeight;
      // Centre below the nav; if taller than the screen, pin by the bottom edge so the controls stay visible.
      const top = Math.min(NAV_PX + Math.max(0, (vh - NAV_PX - h) / 2), vh - h);
      geo.current = { step: vh * STEP_VH, top };
      pn.style.top = `${top}px`;
      tr.style.height = `${h + (n - 1) * vh * STEP_VH}px`;
      draw();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(pn);
    addEventListener("scroll", draw, { passive: true });
    addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      removeEventListener("scroll", draw);
      removeEventListener("resize", measure);
      tr.style.height = pn.style.top = "";
    };
  }, [ids, open]); // eslint-disable-line

  const goTo = (i: number, behavior: ScrollBehavior = reduced() ? "instant" : "smooth") => {
    const { step, top } = geo.current;
    if (track.current) scrollTo({ top: scrollY + track.current.getBoundingClientRect().top - top + clamp(i, 0, n - 1) * step, behavior });
  };

  // Keep the same project on screen when switching between deck and list.
  useEffect(() => {
    if (!toggled.current) return;
    toggled.current = false;
    if (open) track.current?.querySelectorAll(".pc")[front]?.scrollIntoView({ block: "center", behavior: "instant" });
    else goTo(front, "instant");
  }, [open]); // eslint-disable-line

  const toggle = () => { toggled.current = true; setOpen(!open); };

  const onKey = (e: KeyboardEvent) => {
    if (open) return;
    if (e.key === "ArrowRight") goTo(front + 1);
    else if (e.key === "ArrowLeft") goTo(front - 1);
  };

  const down = (e: PointerEvent<HTMLElement>) => {
    if (open || n < 2 || e.button || (e.target as Element).closest("a")) return;
    drag.current = { id: e.pointerId, x: e.clientX };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.classList.add("drag");
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    if (drag.current?.id === e.pointerId) e.currentTarget.style.setProperty("--dx", `${e.clientX - drag.current.x}px`);
  };
  const up = (e: PointerEvent<HTMLElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    const dx = e.clientX - drag.current.x;
    drag.current = null;
    e.currentTarget.classList.remove("drag");
    e.currentTarget.style.setProperty("--dx", "0px");
    if (e.type === "pointerup" && Math.abs(dx) > SWIPE_PX) goTo(front + (dx < 0 ? 1 : -1));
  };

  return (
    <div ref={track} onKeyDown={onKey} role="group" aria-label="Projects">
      <div className={open ? "" : "ppin"} ref={pin}>
      <div className={`pstack ${open ? "list" : "deck"}`}>
      {items.map((p, i) => {
        const live = safeUrl(p.live_url), img = safeUrl(p.image_url);
        return (
          <article
            className={`pc${open && i % 2 ? " flip" : ""}${!open && i > front ? " behind" : ""}`}
            style={{ "--i": open ? i - front : 0, zIndex: n - i } as CSSProperties}
            key={p.id} aria-labelledby={`p${i}`} inert={!open && i !== front}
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
              <button className="pbtn" aria-label="Previous project" disabled={front === 0} onClick={() => goTo(front - 1)}>←</button>
              <span className="pcount" aria-live="polite"><span className="sr">{items[front].name}, </span>{front + 1} of {n}</span>
              <button className="pbtn" aria-label="Next project" disabled={front === n - 1} onClick={() => goTo(front + 1)}>→</button>
            </>
          )}
          <button className="btn" aria-expanded={open} onClick={toggle}>{open ? "Stack projects" : "Show all"}</button>
        </div>
      )}
      </div>
    </div>
  );
}
