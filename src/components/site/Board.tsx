import { useEffect, useRef, useState, type PointerEvent } from "react";
import { WORLDS, type World } from "@/data/skills";
import { PROJECTS } from "@/data/projects";
import { ATTACKS, STEP_LABELS } from "@/data/attacks";
import { WORLD_LABELS, WORLD_PROJECTS } from "@/data/board";
import { Zap } from "lucide-react";
import TechList from "./TechIcon";
import { reducedMotion, useInView } from "./useInView";

const W = 640;
const H = 600;

/** One corner's traces, drawn for the top-left chip and mirrored for the others. */
const buildTraces = (flipX: boolean, flipY: boolean) => {
  const p = (x: number, y: number) => `${flipX ? W - x : x} ${flipY ? H - y : y}`;
  const side = [
    [70, 288],
    [95, 268],
    [120, 248],
    [145, 228],
  ].map(([x, y]) => `M${p(x, 135)} L${p(x, y - 30)} L${p(x + 30, y)} L${p(222, y)}`);
  const top = [
    [80, 285],
    [62, 305],
  ].map(([y, x]) => `M${p(210, y)} L${p(x - 30, y)} L${p(x, y + 30)} L${p(x, 202)}`);
  return [...side, ...top];
};

const CORNERS: { key: World["key"]; fx: boolean; fy: boolean; pos: string }[] = [
  { key: "cyber", fx: false, fy: false, pos: "tl" },
  { key: "build", fx: true, fy: false, pos: "tr" },
  { key: "hardware", fx: false, fy: true, pos: "bl" },
  { key: "ai", fx: true, fy: true, pos: "br" },
];
const TRACES = CORNERS.map((c) => ({ key: c.key, paths: buildTraces(c.fx, c.fy) }));
const HOLES = [
  [20, 20],
  [W - 20, 20],
  [20, H - 20],
  [W - 20, H - 20],
];
const PINS = [228, 248, 268, 288, 312, 332, 352, 372];

/** Surface-mount parts that fill the board between the buses. */
const Parts = () => (
  <g className="smd">
    {[[262, 40], [292, 40], [322, 40], [352, 40], [262, 542], [292, 542], [322, 542], [352, 542]].map(([x, y]) => (
      <g key={`${x}-${y}`}>
        <rect className="pad" x={x} y={y} width="22" height="12" />
        <rect className="body" x={x + 5} y={y} width="12" height="12" />
      </g>
    ))}
    {[[36, 300], [604, 300]].map(([x, y]) => (
      <g key={x}>
        <circle className="can" cx={x} cy={y} r="17" />
        <path className="can-mark" d={`M${x - 14} ${y + 9} A17 17 0 0 0 ${x + 14} ${y + 9} Z`} />
      </g>
    ))}
    {Array.from({ length: 10 }, (_, i) => (
      <rect key={i} className="pad" x={233 + i * 18} y={H - 24} width="11" height="24" />
    ))}
    <circle className="led" cx="410" cy="26" r="8" />
    <circle className="led-on" cx="410" cy="26" r="6" />
    <rect className="usb" x="284" y="-6" width="72" height="34" rx="3" />
    <rect className="usb-slot" x="296" y="-6" width="48" height="12" />
  </g>
);

/** The hero: a board with Ricky as the main chip. Picking a chip lights its traces. */
const Board = () => {
  const [active, setActive] = useState<World["key"]>("cyber");
  const world = WORLDS.find((w) => w.key === active)!;
  const [ref, inView] = useInView<HTMLDivElement>();
  const readout = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const board = useRef<HTMLDivElement>(null);
  /** 0: idle, 1: under attack, 2: detected, 3: blocked. `run` restarts the animation. */
  const [stage, setStage] = useState(0);
  const [run, setRun] = useState(0);
  const attack = ATTACKS[active];
  const projects = PROJECTS.filter((p) => WORLD_PROJECTS[active].includes(p.code));

  useEffect(() => {
    if (!run) return;
    if (reducedMotion()) return setStage(3);
    setStage(1);
    const timers = [window.setTimeout(() => setStage(2), 1500), window.setTimeout(() => setStage(3), 2800)];
    return () => timers.forEach(clearTimeout);
  }, [run]);

  // On a short screen, bring the log into view once it is there.
  const attacking = stage > 0;
  useEffect(() => {
    if (attacking) readout.current?.scrollIntoView({ block: "nearest" });
  }, [attacking, run]);

  const stop = () => {
    setRun(0);
    setStage(0);
  };
  const pick = (key: World["key"]) => {
    stop();
    setActive(key);
  };

  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reducedMotion()) return;
    const r = e.currentTarget.getBoundingClientRect();
    board.current?.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    board.current?.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const settle = () => {
    board.current?.style.setProperty("--px", "0");
    board.current?.style.setProperty("--py", "0");
  };

  return (
    <div className="board-wrap">
      <div ref={ref} className={inView ? "board-stage" : "board-stage is-paused"} onPointerMove={tilt} onPointerLeave={settle}>
      <div ref={board} className="board">
        <svg className="board-art" viewBox={`0 0 ${W} ${H}`} aria-hidden>
          <Parts />
          {HOLES.map(([x, y]) => (
            <circle key={`${x}-${y}`} className="hole" cx={x} cy={y} r="8" />
          ))}
          {TRACES.map((t) => (
            <g key={t.key} className={t.key !== active ? "traces" : stage === 0 ? "traces is-on" : stage === 3 ? "traces is-safe" : "traces is-hit"}>
              {t.key === active && t.paths.map((d) => <path key={`g${d}`} className="glow" d={d} pathLength={100} />)}
              {t.paths.map((d) => (
                <path key={d} d={d} pathLength={100} />
              ))}
              {t.key === active && (stage === 1 || stage === 2) && t.paths.map((d) => (
                <path key={`a${run}${d}`} className="strike" d={d} pathLength={100} />
              ))}
              {t.key === active && stage === 0 && t.paths.map((d) => (
                <path key={`s${d}`} className="signal" d={d} pathLength={100} />
              ))}
            </g>
          ))}
          {PINS.map((v) => (
            <g key={v} className="pins">
              <rect x="220" y={v - 4} width="14" height="8" />
              <rect x={W - 234} y={v - 4} width="14" height="8" />
            </g>
          ))}
          {[285, 305, 335, 355].map((v) => (
            <g key={v} className="pins">
              <rect x={v - 4} y="200" width="8" height="14" />
              <rect x={v - 4} y={H - 214} width="8" height="14" />
            </g>
          ))}
        </svg>

        <div className={stage === 3 ? "die is-safe" : "die"}>
          <div className="die-photo" role="img" aria-label="Portrait of Ricky" />
        </div>

        {CORNERS.map((c) => (
          <button
            key={c.key}
            type="button"
            className={`chip chip-${c.pos}`}
            aria-pressed={c.key === active}
            onClick={() => pick(c.key)}
          >
            {WORLD_LABELS[c.key]}
          </button>
        ))}
      </div>
      </div>

      <div className="attack-actions">
        <button ref={trigger} type="button" className="btn btn-line" onClick={() => setRun((r) => r + 1)}>
          <Zap size={18} aria-hidden /> {stage > 0 ? "Run it again" : "Simulate an attack"}
        </button>
        {stage > 0 && <button type="button" className="btn btn-line" onClick={() => { trigger.current?.focus(); stop(); }}>Close</button>}
      </div>
      <div ref={readout} className="board-readout" aria-live="polite">
        {stage > 0 ? (
          <>
            <p className="readout-line">Simulation: {attack.title}</p>
            <ol className="attack-log">
              {attack.steps.map((text, i) => (
                <li key={text} className={stage > i ? undefined : "is-waiting"}>
                  <strong>{STEP_LABELS[i]}</strong> <span>{text}</span>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <>
            <p className="readout-line">{world.line}</p>
            <TechList items={world.items} />
            <p className="readout-links">
              <span>Projects: </span>
              {projects.map((p, i) => (
                <span key={p.code}>
                  {i > 0 && ", "}
                  <a href={`#project-${p.code}`}>{p.title}</a>
                </span>
              ))}
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default Board;
