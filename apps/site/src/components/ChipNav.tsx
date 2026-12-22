import { useEffect, useRef, useState } from "react";
import { reduced } from "../lib/hooks";

export default function ChipNav({ items, active }: { items: { id: string; label: string }[]; active: string }) {
  const el = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: false, r: false });

  useEffect(() => {
    const n = el.current;
    if (!n) return;
    const f = () => {
      const l = n.scrollLeft > 4, r = n.scrollLeft + n.clientWidth < n.scrollWidth - 4;
      setEdge((e) => (e.l === l && e.r === r ? e : { l, r }));
    };
    f();
    const ro = new ResizeObserver(f);
    ro.observe(n);
    n.addEventListener("scroll", f, { passive: true });
    return () => { ro.disconnect(); n.removeEventListener("scroll", f); };
  }, [items.length]);

  const go = (left: number) => el.current?.scrollTo({ left, behavior: reduced() ? "auto" : "smooth" });

  // Keep the current section's chip centred in the scroller.
  useEffect(() => {
    const n = el.current, chip = n?.querySelector<HTMLElement>("[aria-current]");
    if (n) go(chip ? chip.offsetLeft - (n.clientWidth - chip.offsetWidth) / 2 : 0);
  }, [active]);

  const page = (d: 1 | -1) => el.current && go(el.current.scrollLeft + d * el.current.clientWidth * 0.7);

  return (
    <div className={`chipnav${edge.l ? " ml" : ""}${edge.r ? " mr" : ""}`}>
      <button className="cna" aria-label="Scroll sections left" hidden={!edge.l} onClick={() => page(-1)}>‹</button>
      <div className="links" ref={el}>
        {items.map(({ id, label }) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>{label}</a>
        ))}
      </div>
      <button className="cna r" aria-label="Scroll sections right" hidden={!edge.r} onClick={() => page(1)}>›</button>
    </div>
  );
}
