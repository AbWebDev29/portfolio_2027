// Logo lookup through the public Iconify API (https://iconify.design/docs/api/search.html).
const API = "https://api.iconify.design";
const PREFIXES = ["logos", "devicon", "simple-icons"]; // colour sets first, then single-colour brand marks

const norm = (s: string) => s.toLowerCase().replace(/\+/g, "plus").replace(/#/g, "sharp").replace(/[^a-z0-9]/g, "");

/** Spellings to try for a skill: "React.js" → reactjs, react; "Linux/Shell" → linuxshell, linux, shell. */
function terms(skill: string): string[] {
  const full = norm(skill);
  const parts = skill.includes("/") ? skill.split("/").map(norm).filter((p) => p.length > 2) : []; // skips "CI", "CD"
  return [...new Set([full, ...parts, full.replace(/(js|css)$/, "")])].filter((t) => t.length > 1);
}

/** Lower is better; null means the icon is not the same name as the skill. */
function rank(id: string, wanted: string[]): number | null {
  const [prefix, name] = id.split(":");
  const t = wanted.indexOf(norm(name.replace(/-(icon|original|plain)$/, "")));
  if (t < 0) return null;
  return t * 10 + PREFIXES.indexOf(prefix) * 2 + (/-(icon|original)$/.test(name) ? 0 : 1); // square marks suit tiles
}

async function search(query: string): Promise<string[]> {
  const q = new URLSearchParams({ query, prefixes: PREFIXES.join(","), limit: "64" });
  const res = await fetch(`${API}/search?${q}`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Logo search failed (${res.status})`);
  return ((await res.json()) as { icons?: string[] }).icons ?? [];
}

/** `best` is set only on a name match, so an unrelated logo is never picked automatically. */
export async function findLogos(skill: string): Promise<{ best?: string; options: string[] }> {
  const wanted = terms(skill);
  const found = new Set<string>();
  // Search words as typed too ("Microsoft Azure"), since the API matches them separately.
  for (const q of new Set([skill.replace(/[./]/g, " ").trim(), ...wanted])) {
    if (q.length < 2) continue;
    for (const id of await search(q)) found.add(id);
    if ([...found].some((id) => rank(id, wanted) !== null)) break;
  }
  const scored = [...found].map((id) => ({ id, r: rank(id, wanted) })).sort((a, b) => (a.r ?? 999) - (b.r ?? 999));
  return { best: scored[0]?.r != null ? scored[0].id : undefined, options: scored.slice(0, 8).map((s) => s.id) };
}

export const previewUrl = (id: string) => `${API}/${id.replace(":", "/")}.svg`;

/** The chosen SVG as a data URI, so the public site never depends on the search service. */
export async function fetchLogo(id: string): Promise<string> {
  const res = await fetch(previewUrl(id), { signal: AbortSignal.timeout(8000) });
  const svg = await res.text();
  if (!res.ok || !svg.startsWith("<svg")) throw new Error("Could not download that logo");
  if (svg.length > 200_000) throw new Error("That logo file is too large");
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
