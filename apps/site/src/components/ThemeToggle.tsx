import { useState } from "react";
import { flushSync } from "react-dom";
import { reduced } from "../lib/hooks";

export default function ThemeToggle() {
  const root = document.documentElement;
  const [light, setLight] = useState(() => root.dataset.mode === "light");

  const toggle = () => {
    const next = !light;
    const apply = () => {
      root.dataset.mode = next ? "light" : "dark";
      flushSync(() => setLight(next));
    };
    try { localStorage.setItem("theme", next ? "light" : "dark"); } catch { /* storage blocked: choice lasts this visit */ }
    if (reduced() || !document.startViewTransition) return apply();
    // Element transitions would otherwise still be mid-fade when the new theme swipes in.
    root.classList.add("theming");
    document.startViewTransition(apply).finished.finally(() => root.classList.remove("theming"));
  };

  return (
    <button className="mode" onClick={toggle} aria-label={light ? "Switch to dark mode" : "Switch to light mode"}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {light
          ? <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.800 9.8Z" />
          : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M19.100 4.900l-1.400 1.400M6.300 17.700l-1.400 1.400" /></>}
      </svg>
    </button>
  );
}
