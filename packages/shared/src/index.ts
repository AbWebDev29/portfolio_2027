// Mirrors supabase/schema.sql. Update both together.
export type TimelineKind = "education" | "experience" | "leadership";

interface ListRow {
  id: string;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: 1;
  name: string;
  roles: string[];
  hero_blurb: string;
  summary: string;
  open_to_text: string;
  email: string;
  phone: string;
  github_url: string;
  linkedin_url: string;
  website: string;
  updated_at: string;
}

export interface Course extends ListRow { name: string }
export interface SkillGroup extends ListRow { name: string; icon: string; skills: string[] }
export interface TimelineEntry extends ListRow {
  kind: TimelineKind; date_label: string; title: string; org: string; bullets: string[];
}
export interface Project extends ListRow {
  name: string; date_label: string; stack: string[]; metric_value: string; metric_label: string;
  bullets: string[]; live_url: string; image_url: string;
}
export interface Certification extends ListRow {
  title: string; issuer: string; description: string; icon: string; image_url: string; credential_url: string;
}
export interface MessageInsert { name: string; email: string; body: string }
export interface Message extends MessageInsert { id: string; created_at: string }

export interface Content {
  profile: Profile | null;
  courses: Course[];
  skillGroups: SkillGroup[];
  timeline: TimelineEntry[];
  projects: Project[];
  certifications: Certification[];
}
