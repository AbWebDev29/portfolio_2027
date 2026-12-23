import { useEffect, useState, type RefObject } from "react";

export const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
export const safeUrl = (u: string | null | undefined) => (u && /^https?:\/\//i.test(u) ? u : null);
export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Types and deletes each word in turn; `index` is the word on screen. */
export function useTyper(words: string[]) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const key = words.join("|");
  useEffect(() => {
    setIndex(0);
    if (!words.length) return;
    if (reduced()) { setText(words[0]); return; }
    let wi = 0, ci = 0, del = false, t = 0;
    const step = () => {
      const w = words[wi];
      setText(w.slice(0, ci));
      if (!del && ci < w.length) ci++;
      else if (del && ci > 0) ci--;
      else {
        if (!del) { del = true; t = window.setTimeout(step, 1400); return; }
        del = false; wi = (wi + 1) % words.length; setIndex(wi);
      }
      t = window.setTimeout(step, del ? 35 : 70);
    };
    step();
    return () => clearTimeout(t);
  }, [key]); // eslint-disable-line
  return { text, index };
}

export function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState("");
  const key = ids.join("|");
  useEffect(() => {
    const on = () => {
      let a = "";
      for (const id of ids) {
        const e = document.getElementById(id);
        if (e && e.getBoundingClientRect().top < innerHeight * 0.4) a = id;
      }
      setActive(a);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, [key]); // eslint-disable-line
  return active;
}

/** Sets --prog (0..1 page progress) on the bar only, since a variable on <html> restyles the whole page; returns whether to show back-to-top. */
export function useScrollProgress(bar: RefObject<HTMLElement | null>) {
  const [showTop, setShowTop] = useState(false);
  useEffect(() => {
    const on = () => {
      const root = document.documentElement;
      bar.current?.style.setProperty("--prog", String(scrollY / Math.max(1, root.scrollHeight - innerHeight)));
      setShowTop(scrollY > 700);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, [bar]);
  return showTop;
}

export function useReveal(dep: unknown) {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.12 },
    );
    document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [dep]);
}
