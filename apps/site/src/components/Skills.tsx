import { useState } from "react";
import type { SkillGroup } from "@portfolio/shared";

export default function Skills({ groups }: { groups: SkillGroup[] }) {
  const [i, setI] = useState(0);
  const g = groups[Math.min(i, groups.length - 1)];
  if (!g) return null;
  const n = (x: number) => String(x).padStart(2, "0");
  return (
    <div className="sm">
      <div className="sl" role="tablist">
        {groups.map((x, j) => (
          <button key={x.id} role="tab" aria-selected={j === i} className={`si${j === i ? " on" : ""}`} onClick={() => setI(j)}>
            <span className="n">{n(j + 1)}</span>
            <span className="t">{x.icon} {x.name}</span>
            <span className="ar">→</span>
          </button>
        ))}
      </div>
      <div className="sd" key={g.id} role="tabpanel">
        <div className="sdh">
          <div>
            <small>{n(i + 1)} / {n(groups.length)}</small>
            <h3>{g.name}</h3>
            <p>{g.skills.length} skills</p>
          </div>
          <div className="sdg" aria-hidden="true">{g.icon}</div>
        </div>
        <div className="sdt">{g.skills.map((s) => <span className="chip" key={s}>{s}</span>)}</div>
      </div>
    </div>
  );
}
