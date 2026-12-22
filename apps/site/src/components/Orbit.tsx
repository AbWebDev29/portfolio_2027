import { useState, type CSSProperties } from "react";
import { SKILL_ICONS } from "../lib/skillIcons";

const RINGS = [
  { size: 6, r: 0.2, t: "40s" },
  { size: 9, r: 0.33, t: "60s" },
  { size: Infinity, r: 0.455, t: "85s" },
];

/** Skill logos circling in three rings; hovering or tapping one names it in the centre. */
export default function Orbit({ skills }: { skills: string[] }) {
  const [name, setName] = useState("");
  const known = [...new Set(skills)].filter((s) => SKILL_ICONS[s.toLowerCase()]);
  let from = 0;
  return (
    <div className="orbit" onPointerLeave={() => setName("")}>
      {RINGS.map((ring, i) => {
        const items = known.slice(from, from + ring.size);
        from += items.length;
        if (!items.length) return null;
        return (
          <div className={`oring${i % 2 ? " rev" : ""}`} key={i} style={{ "--r": ring.r, "--t": ring.t } as CSSProperties}>
            {items.map((s, k) => (
              <span className="oslot" key={s} style={{ "--a": `${(360 / items.length) * k}deg` } as CSSProperties}>
                <span className="oicon" title={s} onPointerEnter={() => setName(s)} onClick={() => setName(s)}>
                  <svg viewBox="0 0 24 24"><path d={SKILL_ICONS[s.toLowerCase()]} /></svg>
                </span>
              </span>
            ))}
          </div>
        );
      })}
      <div className="ocore">{name || "My toolbox"}</div>
    </div>
  );
}
