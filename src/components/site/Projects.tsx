import { Suspense, lazy, type PointerEvent } from "react";
import { Github } from "lucide-react";
import { PROJECTS, type Project } from "@/data/projects";
import { PROJECT_FLOWS, type Flow } from "@/data/board";
import TechList, { BrandMark } from "./TechIcon";
import { useInView } from "./useInView";

const LeakWatchDemo = lazy(() => import("./LeakWatchDemo"));

/** Chamfered wires joining n evenly spaced blocks to the core. */
const Wires = ({ n, flip = false }: { n: number; flip?: boolean }) => {
  const d = Array.from({ length: n }, (_, i) => {
    const y = ((i + 0.5) / n) * 100;
    return flip ? `M0 50 H8 L20 ${y} H28` : `M0 ${y} H8 L20 50 H28`;
  }).join(" ");
  return (
    <svg className="wires" viewBox="0 0 28 100" preserveAspectRatio="none" aria-hidden>
      <path d={d} />
      <path className="flow" d={d} />
    </svg>
  );
};

/** Lets the stylesheet light the dot grid around the cursor. */
const trackPointer = (e: PointerEvent<HTMLElement>) => {
  const el = e.currentTarget;
  const box = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - box.left}px`);
  el.style.setProperty("--my", `${e.clientY - box.top}px`);
};

const Diagram = ({ flow, title }: { flow: Flow; title: string }) => {
  const [ref, onScreen] = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={onScreen ? "diagram is-flowing" : "diagram"}
      onPointerMove={trackPointer}
      role="img"
      aria-label={`${title}: ${flow.inputs.join(", ")} into ${flow.core}, out to ${flow.outputs.join(", ")}`}
    >
      <ul>{flow.inputs.map((t) => <li key={t}><span>{t}</span></li>)}</ul>
      <Wires n={flow.inputs.length} />
      <strong>{flow.core}</strong>
      <Wires n={flow.outputs.length} flip />
      <ul>{flow.outputs.map((t) => <li key={t}><span>{t}</span></li>)}</ul>
    </div>
  );
};

const hasOwnRepo = (p: Project) => !!p.repo && p.repo.split("/").length > 4;

const Featured = ({ p }: { p: Project }) => {
  const [ref, seen] = useInView<HTMLElement>(true, "0px 0px -30% 0px");
  const [demoRef, demoNear] = useInView<HTMLDivElement>(true, "800px");
  return (
    <article ref={ref} id={`project-${p.code}`} className={seen ? "project is-live" : "project"}>
      <div className="project-copy">
        <h3>{p.title}</h3>
        <p>{p.description}</p>
        <TechList items={p.tags} />
        {(hasOwnRepo(p) || p.live) && <p className="project-links">
          {hasOwnRepo(p) && (
            <a href={p.repo} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} source on GitHub`} data-tip="GitHub">
              <Github size={22} aria-hidden />
            </a>
          )}
          {p.live && (
            <a href={p.live} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} on npm`} data-tip="npm">
              <BrandMark id="npm" />
            </a>
          )}
        </p>}
      </div>
      <Diagram flow={PROJECT_FLOWS[p.code]} title={p.title} />
      {p.title === "LeakWatch" && (
        <div ref={demoRef} className="demo">
          {demoNear && <Suspense fallback={null}><LeakWatchDemo /></Suspense>}
        </div>
      )}
    </article>
  );
};

const Projects = () => {
  const featured = PROJECTS.filter((p) => PROJECT_FLOWS[p.code]);
  const rest = PROJECTS.filter((p) => !PROJECT_FLOWS[p.code]);

  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="wrap">
        <h2 id="work-title">Work</h2>
        <nav className="project-index" aria-label="Projects">
          {[...featured, ...rest].map((p) => <a key={p.code} href={`#project-${p.code}`}>{p.title}</a>)}
        </nav>
        {featured.map((p) => <Featured key={p.code} p={p} />)}
        <div className="project-rest">
          {rest.map((p) => (
            <article key={p.code} id={`project-${p.code}`}>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <TechList items={p.tags} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;
