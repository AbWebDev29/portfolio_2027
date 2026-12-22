import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { Certification } from "@portfolio/shared";
import { reduced, safeUrl } from "../lib/hooks";

const SWIPE_PX = 50;
const AUTO_MS = 4000;

/** 3D carousel: the front certificate faces the visitor, the others recede to either side. */
export default function Certs({ items }: { items: Certification[] }) {
  const n = items.length;
  const [pos, setPos] = useState(0);
  const [hold, setHold] = useState(false);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const front = pos % n;
  const go = (d: number) => setPos((front + d + n) % n);

  useEffect(() => {
    if (hold || n < 2 || reduced()) return;
    const t = setTimeout(() => go(1), AUTO_MS);
    return () => clearTimeout(t);
  }, [front, hold, n]); // eslint-disable-line

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
  };
  const down = (e: PointerEvent) => { startX.current = e.clientX; swiped.current = false; };
  const up = (e: PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > SWIPE_PX) { swiped.current = true; go(dx < 0 ? 1 : -1); }
  };

  return (
    <div
      className="car" role="group" aria-roledescription="carousel" aria-label="Certifications" onKeyDown={onKey}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHold(true); }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setHold(false); }}
      onFocus={() => setHold(true)} onBlur={() => setHold(false)}
    >
      <div className="carstage" onPointerDown={down} onPointerUp={up} onPointerCancel={() => { startX.current = null; }}>
        {items.map((c, i) => {
          const img = safeUrl(c.image_url), link = safeUrl(c.credential_url);
          const half = Math.floor(n / 2), o = ((i - front + n + half) % n) - half;
          return (
            <figure
              className={`print${o ? "" : " on"}`} key={c.id} onClick={() => { if (o && !swiped.current) setPos(i); }}
              style={{ "--o": o, "--a": Math.abs(o), zIndex: n - Math.abs(o), visibility: Math.abs(o) > 2 ? "hidden" : undefined } as CSSProperties}
            >
              <span className="peg" aria-hidden="true" />
              <div className="paper" inert={o !== 0}>
                <div className="pimg">
                  {img ? <img src={img} alt={c.title} loading="lazy" draggable={false} /> : <div><b>{c.icon || "🏅"}</b>Certificate</div>}
                </div>
                <div className="pcap">
                  <h3>{c.title}</h3>
                  <small>{c.issuer}</small>
                  <small>{c.description}</small>
                  {link && <a href={link} target="_blank" rel="noopener noreferrer">Verify ↗</a>}
                </div>
              </div>
            </figure>
          );
        })}
      </div>
      {n > 1 && (
        <div className="pctl">
          <button className="pbtn" aria-label="Previous certificate" onClick={() => go(-1)}>←</button>
          <span className="pcount" aria-live={hold ? "polite" : "off"}><span className="sr">{items[front].title}, </span>{front + 1} of {n}</span>
          <button className="pbtn" aria-label="Next certificate" onClick={() => go(1)}>→</button>
        </div>
      )}
    </div>
  );
}
