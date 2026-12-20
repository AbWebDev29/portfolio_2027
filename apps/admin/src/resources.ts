export type FieldType = "text" | "textarea" | "list" | "number" | "bool" | "select" | "image";

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  help?: string;
}

export interface Resource {
  table: string;
  label: string;
  titleKey: string;
  fields: Field[];
  singleton?: boolean; // one row with id = 1
  readOnly?: boolean;  // view + delete only
  orderBy?: "sort_order" | "created_at";
}

const order: Field[] = [
  { key: "sort_order", label: "Order (low = first)", type: "number" },
  { key: "published", label: "Published", type: "bool" },
];

export const resources: Resource[] = [
  {
    table: "projects", label: "Projects", titleKey: "name",
    fields: [
      { key: "name", label: "Name", type: "text" },
      { key: "date_label", label: "Dates", type: "text", help: "e.g. Feb – Jun 2026" },
      { key: "stack", label: "Tech stack", type: "list", help: "One per line" },
      { key: "metric_value", label: "Headline metric", type: "text", help: "e.g. 35%" },
      { key: "metric_label", label: "Metric label", type: "text", help: "e.g. lower latency" },
      { key: "bullets", label: "Highlights", type: "list", help: "One per line" },
      { key: "live_url", label: "Live URL (https://…)", type: "text" },
      { key: "image_url", label: "Preview image", type: "image" },
      ...order,
    ],
  },
  {
    table: "certifications", label: "Certifications", titleKey: "title",
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "issuer", label: "Issuer", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "icon", label: "Emoji icon (shown if no image)", type: "text" },
      { key: "image_url", label: "Certificate image", type: "image" },
      { key: "credential_url", label: "Verify URL (https://…)", type: "text" },
      ...order,
    ],
  },
  {
    table: "timeline", label: "Education / Experience / Leadership", titleKey: "title",
    fields: [
      { key: "kind", label: "Section", type: "select", options: ["education", "experience", "leadership"] },
      { key: "title", label: "Title / role", type: "text" },
      { key: "org", label: "Organisation", type: "text" },
      { key: "date_label", label: "Dates", type: "text" },
      { key: "bullets", label: "Bullets", type: "list", help: "One per line" },
      ...order,
    ],
  },
  {
    table: "skill_groups", label: "Skill groups", titleKey: "name",
    fields: [
      { key: "name", label: "Group name", type: "text" },
      { key: "icon", label: "Emoji icon", type: "text" },
      { key: "skills", label: "Skills", type: "list", help: "One per line" },
      ...order,
    ],
  },
  {
    table: "courses", label: "Coursework", titleKey: "name",
    fields: [{ key: "name", label: "Course", type: "text" }, ...order],
  },
  {
    table: "profile", label: "Profile & hero", titleKey: "name", singleton: true,
    fields: [
      { key: "name", label: "Name", type: "text" },
      { key: "roles", label: "Roles (hero line)", type: "list", help: "One per line" },
      { key: "open_to_text", label: "Availability badge", type: "text" },
      { key: "hero_blurb", label: "Hero blurb", type: "textarea" },
      { key: "summary", label: "About summary", type: "textarea" },
      { key: "email", label: "Email", type: "text" },
      { key: "phone", label: "Phone", type: "text" },
      { key: "github_url", label: "GitHub URL", type: "text" },
      { key: "linkedin_url", label: "LinkedIn URL", type: "text" },
      { key: "website", label: "Website", type: "text" },
    ],
  },
  {
    table: "messages", label: "Inbox", titleKey: "name", readOnly: true, orderBy: "created_at",
    fields: [
      { key: "name", label: "From", type: "text" },
      { key: "email", label: "Email", type: "text" },
      { key: "body", label: "Message", type: "textarea" },
    ],
  },
];
