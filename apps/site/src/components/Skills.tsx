import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { SkillGroup } from "@portfolio/shared";

/* Line icons picked by words in the group name; other groups fall back to their emoji. */
const ICONS: [RegExp, ReactNode][] = [
  [/language/i, <><rect x="4" y="9" width="40" height="30" rx="4" /><path d="m18 18-7 6 7 6m12-12 7 6-7 6m-3-15-6 18" /></>],
  [/core|algorithm/i, <><circle cx="24" cy="10" r="5" /><circle cx="11" cy="36" r="5" /><circle cx="37" cy="36" r="5" /><path d="M21 14 13 31m14-17 8 17M16 36h16" /></>],
  [/server|web/i, <><rect x="8" y="7" width="32" height="14" rx="3" /><rect x="8" y="27" width="32" height="14" rx="3" /><path d="M14 14h.1M14 34h.1M22 14h12M22 34h12" /></>],
  [/cloud|data/i, <><path d="M13 30a9 9 0 0 1 1-18 12 12 0 0 1 23 3 8 8 0 0 1-1 15Z" /><ellipse cx="24" cy="32" rx="8" ry="3" /><path d="M16 32v9c0 2 4 3 8 3s8-1 8-3v-9" /></>],
  [/developer|tool|ai/i, <><rect x="12" y="12" width="24" height="24" rx="5" /><path d="M19 4v8m10-8v8M19 36v8m10-8v8M4 19h8m-8 10h8m24-10h8m-8 10h8M20 28l4-9 4 9m-7-3h6" /></>],
  [/profession|soft|lead/i, <><circle cx="24" cy="15" r="6" /><path d="M14 40v-5c0-6 4-10 10-10s10 4 10 10v5" /><circle cx="9" cy="22" r="4" /><circle cx="39" cy="22" r="4" /><path d="M3 38c0-5 2-8 7-8m35 8c0-5-2-8-7-8" /></>],
];
/* Corner each block flies in from, repeating with the six-block layout: [x, y]. */
const FROM = [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 1], [1, 1]];

export default function Skills({ groups }: { groups: SkillGroup[] }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // offsetTop ignores the fly-in transform, so each block triggers from where it will land.
    const check = () => {
      const top = el.getBoundingClientRect().top;
      for (const b of el.children as HTMLCollectionOf<HTMLElement>) {
        const y = top + b.offsetTop;
        if (y < innerHeight * 0.82) b.classList.add("in");
        else if (y > innerHeight) b.classList.remove("in"); // replays on the next scroll down
      }
    };
    check();
    addEventListener("scroll", check, { passive: true });
    addEventListener("resize", check);
    return () => { removeEventListener("scroll", check); removeEventListener("resize", check); };
  }, [groups.length]);

  return (
    <div className="sb" ref={root}>
      {groups.map((g, i) => {
        const icon = ICONS.find(([re]) => re.test(g.name))?.[1];
        const [fx, fy] = FROM[i % FROM.length];
        return (
          <article className="sbk" key={g.id} style={{ "--fx": fx, "--fy": fy, "--k": i } as CSSProperties}>
            <span className="sbi" aria-hidden="true">{icon ? <svg viewBox="0 0 48 48">{icon}</svg> : g.icon}</span>
            <div>
              <h3>{g.name}</h3>
              <ul>{g.skills.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          </article>
        );
      })}
    </div>
  );
}
