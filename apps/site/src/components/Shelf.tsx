import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { SkillGroup } from "@portfolio/shared";
import { reduced } from "../lib/hooks";
import { skillLogo } from "../lib/skillIcons";

const columns = () => (innerWidth < 860 ? 4 : 7);

/** Equal-width rows in skill-group order, so tiles line up from row to row. */
function toRows(groups: SkillGroup[], size: number) {
  const all = groups.flatMap((g) =>
    g.skills.flatMap((name) => {
      const src = skillLogo(name, g.logos);
      return src ? [{ name, src, group: g.name }] : [];
    }),
  );
  return Array.from({ length: Math.ceil(all.length / size) }, (_, i) => all.slice(i * size, (i + 1) * size));
}

/** Logo tiles in rows receding in depth; scrolling brings the next row to the front. */
export default function Shelf({ groups }: { groups: SkillGroup[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [max, setMax] = useState(columns);
  const rows = toRows(groups, max);
  const flat = reduced();

  useEffect(() => {
    const onResize = () => setMax(columns());
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || flat || !rows.length) return;
    const stage = el.firstElementChild as HTMLElement;
    const lines = el.querySelectorAll<HTMLElement>(".srow");
    const update = () => {
      const stick = parseFloat(getComputedStyle(stage).top) || 0;
      const span = Math.max(1, el.offsetHeight - stage.offsetHeight); // 0 with a single row
      const p = Math.min(1, Math.max(0, (stick - el.getBoundingClientRect().top) / span)) * (lines.length - 1);
      const f = p % 1;
      const q = Math.floor(p) + f * f * (3 - 2 * f); // eases, so each row settles at the front
      lines.forEach((line, i) => {
        const d = i - q; // rows behind the front one; negative once it has passed
        const scale = d >= 0 ? 1 / (1 + d * 0.45) : 1 - d * 0.35;
        const y = d >= 0 ? -(1 - scale) * 280 : -d * 190;
        line.style.transform = `translateY(${y}px) scale(${scale})`;
        line.style.opacity = String(Math.max(0, d >= 0 ? 1 - d * 0.24 : 1 + d * 1.7));
        line.style.zIndex = String(100 - i);
        line.style.setProperty("--label", String(Math.max(0, 1 - Math.abs(d) * 2.5)));
      });
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => { removeEventListener("scroll", update); removeEventListener("resize", update); };
  }, [rows.length, max, flat]);

  if (!rows.length) return null;
  return (
    <div className={`shelf${flat ? " flat" : ""}`} ref={root} style={{ "--n": rows.length } as CSSProperties}>
      <div className="sstage">
        {rows.map((row, i) => (
          <ul className="srow" key={i}>
            {row.map((t) => (
              <li key={t.group + t.name}>
                <span className="stile"><img src={t.src} alt="" /></span>
                <b>{t.name}</b>
                <small>{t.group}</small>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
