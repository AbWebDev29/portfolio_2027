import { useEffect, useRef, useState } from "react";
import { skillLogo } from "../../site/src/lib/skillIcons";
import { fetchLogo, findLogos, previewUrl } from "./lib/logoSearch";

type Logos = Record<string, string>;

/** Skill list editor: adding a skill searches for its logo; any logo can be changed or removed. */
export default function SkillsInput({ skills, logos, onChange }: {
  skills: string[]; logos: Logos; onChange: (skills: string[], logos: Logos) => void;
}) {
  const [draft, setDraft] = useState("");
  const [picker, setPicker] = useState<{ skill: string; options: string[] } | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  // Searches finish later, so they write onto the latest values, not the ones they started with.
  const latest = useRef({ skills, logos });
  latest.current = { skills, logos };
  // A search can outlive this editor; it must not write into the group opened next.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  function emit(s: string[], l: Logos) {
    if (!alive.current) return;
    latest.current = { skills: s, logos: l };
    onChange(s, l);
  }

  async function choose(skill: string, id: string) {
    const data = await fetchLogo(id);
    const { skills: s, logos: l } = latest.current;
    if (s.includes(skill)) emit(s, { ...l, [skill]: data });
  }

  async function lookup(skill: string, auto: boolean) {
    setBusy(true); setNote(`Searching a logo for ${skill}…`); setPicker(null);
    try {
      const { best, options } = await findLogos(skill);
      if (auto && best) await choose(skill, best);
      if (options.length) setPicker({ skill, options });
      setNote(auto && best ? `Logo added for ${skill}. Pick another below if it is wrong, then Save.`
        : options.length ? `Pick a logo for ${skill}, then Save.` : `No logo found for ${skill}.`);
    } catch (e) {
      setNote(`${(e as Error).message}. The skill is kept; use “Find logo” to retry.`);
    }
    setBusy(false);
  }

  function add() {
    const skill = draft.trim();
    if (!skill) return;
    if (skills.some((s) => s.toLowerCase() === skill.toLowerCase())) return setNote(`${skill} is already in this group.`);
    emit([...skills, skill], logos);
    setDraft("");
    if (!skillLogo(skill)) void lookup(skill, true);
    else { setPicker(null); setNote(`${skill} already has a logo.`); }
  }

  function drop(skill: string) {
    const { [skill]: _, ...rest } = logos;
    emit(skills.filter((s) => s !== skill), rest);
    if (picker?.skill === skill) setPicker(null);
  }

  return (
    <div className="skillsfield">
      <ul>
        {skills.map((s) => {
          const src = skillLogo(s, logos);
          return (
            <li key={s}>
              <span className="logobox">{src && <img src={src} alt="" />}</span>
              <span className="grow">{s}</span>
              <button type="button" disabled={busy} onClick={() => lookup(s, false)}>{src ? "Change logo" : "Find logo"}</button>
              <button type="button" className="danger" aria-label={`Remove ${s}`} onClick={() => drop(s)}>✕</button>
            </li>
          );
        })}
      </ul>
      <div className="addrow">
        <input value={draft} placeholder="New skill, e.g. Kubernetes" aria-label="New skill"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (!busy) add(); } }} />
        <button type="button" disabled={busy || !draft.trim()} onClick={add}>Add skill</button>
      </div>
      {note && <small className="mut" role="status">{note}</small>}
      {picker && (
        <div className="logopick">
          {picker.options.map((id) => (
            <button type="button" key={id} title={id} disabled={busy}
              onClick={() => choose(picker.skill, id).then(() => { setPicker(null); setNote("Logo changed. Save to keep it."); })
                .catch((e: Error) => setNote(e.message))}>
              <img src={previewUrl(id)} alt={id} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
