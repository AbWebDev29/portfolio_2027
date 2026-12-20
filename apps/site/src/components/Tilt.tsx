import type { PointerEvent, ReactNode } from "react";

export default function Tilt({ className = "", children }: { className?: string; children: ReactNode }) {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", (x - 0.5) * 8 + "deg");
    el.style.setProperty("--rx", (0.5 - y) * 8 + "deg");
  };
  const leave = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };
  return <div className={`tilt ${className}`} onPointerMove={move} onPointerLeave={leave}>{children}</div>;
}
