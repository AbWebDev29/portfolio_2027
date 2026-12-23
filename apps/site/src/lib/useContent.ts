import { useCallback, useEffect, useRef, useState } from "react";
import type {
  Certification, Content, Course, Profile, Project, SkillGroup, TimelineEntry,
} from "@portfolio/shared";
import { supabase } from "./supabase";

const COLS = {
  profile: "id,name,roles,hero_blurb,summary,open_to_text,email,phone,github_url,linkedin_url,website",
  courses: "id,name,sort_order,published",
  skill_groups: "*", // not named: a database without the newer "logos" column must still load
  timeline: "id,kind,date_label,title,org,bullets,sort_order,published",
  projects: "id,name,date_label,stack,metric_value,metric_label,bullets,live_url,image_url,sort_order,published",
  certifications: "id,title,issuer,description,icon,image_url,credential_url,sort_order,published",
} as const;

const STALE_MS = 30_000;

async function load(): Promise<Content> {
  const list = (t: Exclude<keyof typeof COLS, "profile">) =>
    supabase.from(t).select(COLS[t]).eq("published", true).order("sort_order");
  const [p, c, s, t, pr, ce] = await Promise.all([
    supabase.from("profile").select(COLS.profile).eq("id", 1).maybeSingle(),
    list("courses"), list("skill_groups"), list("timeline"), list("projects"), list("certifications"),
  ]);
  const failed = [p, c, s, t, pr, ce].find((r) => r.error);
  if (failed?.error) {
    console.error(failed.error);
    throw new Error(/abort|fetch|network|load failed/i.test(failed.error.message)
      ? "Check your connection and try again." : "Please try again in a moment.");
  }
  return {
    profile: (p.data as unknown as Profile | null) ?? null,
    courses: (c.data ?? []) as unknown as Course[],
    skillGroups: (s.data ?? []) as unknown as SkillGroup[],
    timeline: (t.data ?? []) as unknown as TimelineEntry[],
    projects: (pr.data ?? []) as unknown as Project[],
    certifications: (ce.data ?? []) as unknown as Certification[],
  };
}

// One shared in-flight request: StrictMode's double mount and focus events never fire duplicates.
let inflight: Promise<Content> | null = null;
const fetchContent = () => (inflight ??= load().finally(() => { inflight = null; }));

export function useContent() {
  const [data, setData] = useState<Content | null>(null);
  const [error, setError] = useState<string | null>(null);
  const last = useRef(0);

  const run = useCallback((silent: boolean) => {
    fetchContent()
      .then((d) => {
        last.current = Date.now();
        setError(null);
        setData((prev) => (JSON.stringify(prev) === JSON.stringify(d) ? prev : d));
      })
      .catch((e: Error) => { if (!silent) setError(e.message); });
  }, []);

  useEffect(() => {
    run(false);
    // Pick up admin edits when the visitor returns to the tab.
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - last.current > STALE_MS) run(true);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [run]);

  const retry = useCallback(() => { setError(null); run(false); }, [run]);
  return { data, error, loading: !data && !error, retry };
}
