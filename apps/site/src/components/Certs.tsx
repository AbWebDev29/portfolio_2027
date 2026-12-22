import type { Certification } from "@portfolio/shared";
import { safeUrl } from "../lib/hooks";
import Marquee from "./Marquee";

const TILT = [-0.9, 1.1, -0.5, 0.8, -1];

export default function Certs({ items }: { items: Certification[] }) {
  const cards = items.map((c, i) => {
    const img = safeUrl(c.image_url), link = safeUrl(c.credential_url);
    return (
      <figure className="print" style={{ transform: `rotate(${TILT[i % TILT.length]}deg)` }} key={c.id}>
        <span className="peg" aria-hidden="true" />
        <div className="paper">
          <div className="pimg">
            {img ? <img src={img} alt={c.title} loading="lazy" /> : <div><b>{c.icon || "🏅"}</b>Certificate</div>}
          </div>
          <div className="pcap">
            <h3>{c.title}</h3>
            <small>{c.issuer}</small>
            <small>{c.description}</small>
            {link && <a href={link} target="_blank" rel="noopener noreferrer">Verify ↗</a>}
          </div>
        </div>
      </figure>
    );
  });
  return <Marquee className="cl" items={cards} speed={0.5} />;
}
