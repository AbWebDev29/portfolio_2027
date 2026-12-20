import { useEffect, useState } from "react";
import type {
  Certification, Content, Course, Profile, Project, SkillGroup, TimelineEntry,
} from "@portfolio/shared";
import { supabase } from "./supabase";

async function load(): Promise<Content> {
  const list = (table: string) =>
    supabase.from(table).select("*").eq("published", true).order("sort_order");
  const [p, c, s, t, pr, ce] = await Promise.all([
    supabase.from("profile").select("*").eq("id", 1).maybeSingle(),
    list("courses"), list("skill_groups"), list("timeline"), list("projects"), list("certifications"),
  ]);
  const failed = [p, c, s, t, pr, ce].find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);
  return {
    profile: (p.data as Profile | null) ?? null,
    courses: (c.data ?? []) as Course[],
    skillGroups: (s.data ?? []) as SkillGroup[],
    timeline: (t.data ?? []) as TimelineEntry[],
    projects: (pr.data ?? []) as Project[],
    certifications: (ce.data ?? []) as Certification[],
  };
}

export function useContent() {
  const [data, setData] = useState<Content | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    load()
      .then((d) => alive && setData(d))
      .catch((e: Error) => alive && setError(e.message));
    return () => { alive = false; };
  }, []);
  return { data, error, loading: !data && !error };
}
