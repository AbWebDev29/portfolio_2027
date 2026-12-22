export type FieldType = "text" | "url" | "textarea" | "list" | "number" | "bool" | "select" | "image" | "skills";

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  help?: string;
  required?: boolean;
  logosKey?: string; // "skills" fields: column holding { skill: logo }
}

export interface Resource {
  table: string;
  label: string;
  titleKey: string;
  fields: Field[];
  singleton?: boolean; // one row with id = 1
  readOnly?: boolean;  // view + delete only
  orderBy?: "sort_order" | "created_at";
  icon: string;
}

const order: Field[] = [
  { key: "sort_order", label: "Order (low = first)", type: "number" },
  { key: "published", label: "Published", type: "bool" },
];

export const resources: Resource[] = [
  {
    table: "projects", icon: "🚀", label: "Projects", titleKey: "name",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "date_label", label: "Dates", type: "text", help: "e.g. Feb – Jun 2026" },
      { key: "stack", label: "Tech stack", type: "list", help: "One per line" },
      { key: "metric_value", label: "Headline metric", type: "text", help: "e.g. 35%" },
      { key: "metric_label", label: "Metric label", type: "text", help: "e.g. lower latency" },
      { key: "bullets", label: "Highlights", type: "list", help: "One per line" },
      { key: "live_url", label: "Live URL (https://…)", type: "url" },
      { key: "image_url", label: "Preview image", type: "image" },
      ...order,
    ],
  },
  {
    table: "certifications", icon: "🏅", label: "Certifications", titleKey: "title",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "issuer", label: "Issuer", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "icon", label: "Emoji icon (shown if no image)", type: "text" },
      { key: "image_url", label: "Certificate image", type: "image" },
      { key: "credential_url", label: "Verify URL (https://…)", type: "url" },
      ...order,
    ],
  },
  {
    table: "timeline", icon: "🧗", label: "Education / Experience / Leadership", titleKey: "title",
    fields: [
      { key: "kind", label: "Section", type: "select", options: ["education", "experience", "leadership"] },
      { key: "title", label: "Title / role", type: "text", required: true },
      { key: "org", label: "Organisation", type: "text" },
      { key: "date_label", label: "Dates", type: "text" },
      { key: "bullets", label: "Bullets", type: "list", help: "One per line" },
      ...order,
    ],
  },
  {
    table: "skill_groups", icon: "🧰", label: "Skill groups", titleKey: "name",
    fields: [
      { key: "name", label: "Group name", type: "text", required: true },
      { key: "icon", label: "Emoji icon", type: "text" },
      { key: "skills", label: "Skills", type: "skills", logosKey: "logos", help: "Adding one searches for its logo" },
      ...order,
    ],
  },
  {
    table: "courses", icon: "📚", label: "Coursework", titleKey: "name",
    fields: [{ key: "name", label: "Course", type: "text", required: true }, ...order],
  },
  {
    table: "profile", icon: "👤", label: "Profile & hero", titleKey: "name", singleton: true,
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      { key: "roles", label: "Roles (hero line)", type: "list", help: "One per line" },
      { key: "open_to_text", label: "Availability badge", type: "text" },
      { key: "hero_blurb", label: "Hero blurb", type: "textarea" },
      { key: "summary", label: "About summary", type: "textarea" },
      { key: "email", label: "Email", type: "text" },
      { key: "phone", label: "Phone", type: "text" },
      { key: "github_url", label: "GitHub URL", type: "url" },
      { key: "linkedin_url", label: "LinkedIn URL", type: "url" },
      { key: "website", label: "Website", type: "text" },
    ],
  },
  {
    table: "messages", icon: "📬", label: "Inbox", titleKey: "name", readOnly: true, orderBy: "created_at",
    fields: [
      { key: "name", label: "From", type: "text" },
      { key: "email", label: "Email", type: "text" },
      { key: "body", label: "Message", type: "textarea" },
    ],
  },
];
