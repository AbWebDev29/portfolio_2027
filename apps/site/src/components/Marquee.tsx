import { useEffect, useRef, type ReactNode } from "react";

interface Props { items: ReactNode[]; speed?: number; dir?: 1 | -1; className?: string }

export default function Marquee({ items, speed = 0.6, dir = 1, className = "" }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const st = useRef({ pos: 0, boost: 0, hold: false });

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const sp = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : speed;
    let raf = 0;
    const tick = () => {
      const s = st.current, hw = node.scrollWidth / 2 || 1;
      s.pos += (s.hold ? 0 : sp * dir) + s.boost * 0.12;
      s.boost *= 0.88;
      if (s.pos >= hw) s.pos -= hw;
      if (s.pos < 0) s.pos += hw;
      node.scrollLeft = s.pos;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speed, dir, items.length]);

  return (
    <div className={`mqw ${className}`}>
      <button className="mqa l" aria-label="Scroll left" onClick={() => { st.current.boost -= 360; }}>←</button>
      <div
        className="mq2" ref={el}
        onPointerEnter={() => { st.current.hold = true; }}
        onPointerLeave={() => { st.current.hold = false; }}
        onScroll={(e) => { if (Math.abs(e.currentTarget.scrollLeft - st.current.pos) > 2) st.current.pos = e.currentTarget.scrollLeft; }}
      >
        <div className="mqt">{items}</div>
        <div className="mqt" aria-hidden="true">{items}</div>
      </div>
      <button className="mqa r" aria-label="Scroll right" onClick={() => { st.current.boost += 360; }}>→</button>
    </div>
  );
}
