import { useEffect, useRef } from "react";
import type { Project } from "@portfolio/shared";
import { clamp, safeUrl } from "../lib/hooks";

const BARS = [40, 70, 52, 88, 60, 96, 74];

export default function Projects({ items }: { items: Project[] }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const cards = [...el.querySelectorAll<HTMLElement>(".pc")];
    const f = () => cards.forEach((c, i) => {
      const nx = cards[i + 1];
      let q = 0;
      if (nx) {
        const top = nx.getBoundingClientRect().top, stick = parseFloat(getComputedStyle(nx).top) || 0;
        q = clamp((innerHeight - top) / Math.max(1, innerHeight - stick));
      }
      c.style.transform = `scale(${1 - q * 0.06})`;
      const dim = c.querySelector<HTMLElement>(".pc__dim");
      if (dim) dim.style.opacity = String(q * 0.55);
    });
    f();
    addEventListener("scroll", f, { passive: true });
    addEventListener("resize", f);
    return () => { removeEventListener("scroll", f); removeEventListener("resize", f); };
  }, [items.length]);

  return (
    <div className="pstack" ref={host}>
      {items.map((p, i) => {
        const live = safeUrl(p.live_url), img = safeUrl(p.image_url);
        return (
          <article className={`pc${i % 2 ? " flip" : ""}`} style={{ ["--i" as string]: i }} key={p.id} aria-labelledby={`p${i}`}>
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
  );
}
