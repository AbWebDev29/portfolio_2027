import { memo, type CSSProperties } from "react";

const MIN_ROWS = 6;

/** Decorative rows of oversized role names behind the hero; the row matching `active` lights up. */
function KineticRoles({ roles, active }: { roles: string[]; active: number }) {
  if (!roles.length) return null;
  return (
    <div className="krows" aria-hidden="true">
      {Array.from({ length: Math.max(MIN_ROWS, roles.length) }, (_, r) => {
        const i = r % roles.length, role = roles[i];
        // Repeat short names more often so each half always overfills the viewport.
        const half = Array.from({ length: Math.max(4, Math.ceil(90 / Math.max(1, role.length))) }, (_, k) => <span key={k}>{role}</span>);
        return (
          <div className={`krow${i === active ? " lit" : ""}`} key={r} style={{ "--r": r, "--from": r % 2 ? "22%" : "-22%" } as CSSProperties}>
            <div className="ktrack"><div>{half}</div><div>{half}</div></div>
          </div>
        );
      })}
    </div>
  );
}

export default memo(KineticRoles);
