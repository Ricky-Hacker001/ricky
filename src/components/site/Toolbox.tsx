import { useState } from "react";
import { Bot, BrainCircuit, Cloud, Code2, Container, Cpu, Shield, Wifi, type LucideIcon } from "lucide-react";
import { PROJECTS } from "@/data/projects";
import { SKILL_NODES, type SkillNode } from "@/data/skills";
import TechList from "./TechIcon";
import { useInView } from "./useInView";

const NAMES: Record<string, string> = {
  cyber: "Security",
  fullstack: "Full stack",
  ai: "AI",
  cloud: "Cloud",
  devops: "DevOps",
  electronics: "Electronics",
  iot: "IoT",
  automation: "Automation",
};

const GROUP_ICONS: Record<string, LucideIcon> = {
  cyber: Shield, fullstack: Code2, ai: BrainCircuit, cloud: Cloud, devops: Container, electronics: Cpu, iot: Wifi, automation: Bot,
};

/** Project tags that go by another name in the Toolbox. */
const SAME_AS: Record<string, string> = {
  "Raspberry Pi 4": "Raspberry Pi",
  "Arduino Mega": "Arduino",
  "Express Gateway": "Express",
  "Telegram API": "Telegram Alerts",
  "Git Hooks": "Git",
};
const usedIn = (tool: string) => PROJECTS.filter((p) => p.tags.some((t) => (SAME_AS[t] ?? t) === tool));
const isLinked = (tool: string) => usedIn(tool).length > 0;

/** Largest first, so groups sharing a row are about the same size. */
const GROUPS = [...SKILL_NODES].sort((a, b) => b.items.length - a.items.length);

const Kit = ({ g, open, onPick }: { g: SkillNode; open: string | null; onPick: (tool: string) => void }) => {
  const [ref, seen] = useInView<HTMLElement>(true, "0px 0px -15% 0px");
  const Icon = GROUP_ICONS[g.key];
  return (
    <section ref={ref} className={seen ? "kit is-on" : "kit"} aria-labelledby={`kit-${g.key}`}>
      <h3 id={`kit-${g.key}`}>{Icon && <Icon size={26} aria-hidden />}{NAMES[g.key] ?? g.label}</h3>
      <TechList items={g.items} named isLinked={isLinked} open={open} panelId={`used-${g.key}`} onPick={onPick} />
      {open && g.items.includes(open) && (
        <div id={`used-${g.key}`} className="used" role="region" aria-label={`Projects that used ${open}`}>
          <strong>{open}</strong> was used in
          <ul>
            {usedIn(open).map((p) => <li key={p.code}><a href={`#project-${p.code}`}>{p.title}</a></li>)}
          </ul>
        </div>
      )}
    </section>
  );
};

const Toolbox = () => {
  const [open, setOpen] = useState<string | null>(null);
  const pick = (tool: string) => setOpen((o) => (o === tool ? null : tool));
  return (
    <section id="toolbox" className="section" aria-labelledby="tool-title">
      <div className="wrap">
        <h2 id="tool-title">Toolbox</h2>
        <p className="tool-hint">Pick a tool with a red corner to see the projects that used it.</p>
        <div className="kits">
          {GROUPS.map((g) => <Kit key={g.key} g={g} open={open} onPick={pick} />)}
        </div>
      </div>
    </section>
  );
};

export default Toolbox;
