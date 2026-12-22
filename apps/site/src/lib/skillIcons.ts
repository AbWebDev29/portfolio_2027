// Coloured logos from Devicon 2.18.0 (MIT); linux, cisco and githubcopilot from Simple Icons (CC0). See assets/logos/LICENSE.txt.
const urls = import.meta.glob<string>("../assets/logos/*.svg", { eager: true, query: "?url", import: "default" });

// Keys are lowercased skill names; skills without a logo are skipped by the orbit.
const FILES: Record<string, string> = {
  "java": "java",
  "c/c++": "cplusplus",
  "python": "python",
  "javascript": "javascript",
  "typescript": "typescript",
  "bash/shell": "bash",
  "fastapi": "fastapi",
  "node.js": "nodejs",
  "next.js": "nextjs",
  "express.js": "express",
  "react.js": "react",
  "tailwind css": "tailwindcss",
  "supabase": "supabase",
  "vercel": "vercel",
  "docker": "docker",
  "ci/cd": "githubactions",
  "microsoft azure": "azure",
  "aws": "aws",
  "postgresql": "postgresql",
  "mongodb": "mongodb",
  "mysql": "mysql",
  "linux/shell": "linux",
  "git": "git",
  "cisco packet tracer": "cisco",
  "cursor": "cursor",
  "claude code": "claude",
  "github copilot": "githubcopilot",
  "postman": "postman",
  "figma": "figma",
};

/** A logo picked in the admin wins over the bundled one. Only inline SVG images are accepted from the database. */
export const skillLogo = (skill: string, custom?: Record<string, string>): string | undefined => {
  const own = custom?.[skill];
  return own?.startsWith("data:image/svg+xml,") ? own : urls[`../assets/logos/${FILES[skill.toLowerCase()]}.svg`];
};
