import { ACHIEVEMENTS, EXPERIENCE } from "@/data/experience";
import { CERTIFICATIONS, EDUCATION } from "@/data/profile";
import { formatPeriod } from "@/data/board";
import { useInView } from "./useInView";

const isPlaced = (t: string) => /^\d+\w+ Place — /.test(t);
const PLACED = ACHIEVEMENTS.filter((a) => isPlaced(a.title));
const OTHER = ACHIEVEMENTS.filter((a) => !isPlaced(a.title));

const Awards = () => {
  const [ref, seen] = useInView<HTMLUListElement>(true, "0px 0px -25% 0px");
  return (
    <ul ref={ref} className={seen ? "podium is-on" : "podium"} aria-labelledby="awards-title">
      {PLACED.map((a) => {
        const [place, event] = a.title.split(" — ");
        return (
          <li key={a.code}>
            <p className="place">{place.replace(" Place", "")}</p>
            <h3>{event}</h3>
            <p>{a.detail}</p>
          </li>
        );
      })}
    </ul>
  );
};

const Experience = () => (
  <section id="experience" className="section" aria-labelledby="exp-title">
    <div className="wrap">
      <h2 id="exp-title">Experience</h2>
      <ol className="timeline">
        {EXPERIENCE.map((e) => (
          <li key={e.id}>
            <p className="when">{formatPeriod(e.period)}</p>
            <div>
              <h3>{e.role.replace(/\s+—\s+/, ", ") || e.org}</h3>
              {(e.role || e.place) && (
                <p className="org">
                  {[e.role && e.org, e.place.replace(" · ", ", ")].filter(Boolean).join(", ")}
                </p>
              )}
              {e.work.length > 0 && (
                <ul className="bullets">
                  {e.work.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
        <li>
          <p className="when">{formatPeriod(EDUCATION.period)}</p>
          <div>
            <h3>{EDUCATION.degree}</h3>
            <p className="org">{EDUCATION.school}</p>
            <p className="stack">Focus: {EDUCATION.focus.split(" · ").join(", ")}</p>
          </div>
        </li>
      </ol>

      <h2 className="h2-sm" id="awards-title">Awards</h2>
      <Awards />

      <div className="split">
        <div>
          <h2 className="h2-sm">Disclosures and copyright</h2>
          <ul className="awards">
            {OTHER.map((a) => (
              <li key={a.code}>
                <h3>{a.title.replace(/\s+—\s+/, ": ")}</h3>
                <p>{a.detail}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="h2-sm">Certifications</h2>
          <ul className="certs">
            {CERTIFICATIONS.map((c) => {
              const [a, b] = c.split(" — ");
              const cisco = a === "CISCO";
              return (
                <li key={c}>
                  {cisco ? b : a}
                  <span>{cisco ? "Cisco" : b}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  </section>
);

export default Experience;
