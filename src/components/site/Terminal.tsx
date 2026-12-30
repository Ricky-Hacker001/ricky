import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { SOCIALS } from "@/data/social";
import { PROJECTS } from "@/data/projects";
import { HARDWARE } from "@/data/hardware";
import { SKILL_NODES } from "@/data/skills";
import { FILES, hint, status, submit } from "@/lib/challenge";

type Line = { input?: boolean; text: string };

const QUICK = ["help", "whoami", "projects", "skills", "hardware", "contact"];
const SECTIONS = ["work", "experience", "toolbox", "writing", "contact"];

/** Read-only shell over the portfolio data. Native <dialog> handles focus and Escape. */
const Terminal = ({ onClose }: { onClose: () => void }) => {
  const [lines, setLines] = useState<Line[]>([{ text: 'Type "help" to list commands.' }]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const cursor = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
    // Start on the command line, except on touch, where that would throw up the keyboard.
    if (window.matchMedia("(pointer: fine)").matches) dialog.current?.querySelector("input")?.focus();
  }, []);

  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight });
  }, [lines]);

  const exec = (cmd: string): string[] | Promise<string[]> => {
    switch (cmd) {
      case "help":
        return ["whoami, projects, skills, hardware, contact, resume, blog", `goto <${SECTIONS.join(" | ")}>`, "ls, cat <file>, clear, exit"];
      case "ls":
        return [Object.keys(FILES).filter((f) => !f.startsWith(".")).join("  ")];
      case "ls -a":
      case "ls -la":
      case "ls -al":
        return [Object.keys(FILES).sort().join("  ")];
      case "status":
        return status(PROFILE.email);
      case "whoami":
        return [PROFILE.name, PROFILE.roles.join(", "), PROFILE.intro];
      case "projects":
        return PROJECTS.map((p) => `${p.title}: ${p.tags.slice(0, 3).join(", ")}`);
      case "skills":
        return SKILL_NODES.map((s) => `${s.label.toLowerCase()}: ${s.items.join(", ")}`);
      case "hardware":
        return HARDWARE.map((h) => `${h.name}: ${h.what}`);
      case "contact":
        return [PROFILE.email, SOCIALS.github, SOCIALS.linkedin];
      case "resume":
        window.open(PROFILE.resume, "_blank", "noopener");
        return ["Opened the résumé in a new tab."];
      case "blog":
        navigate("/blog");
        return [];
      case "exit":
        onClose();
        return [];
    }
    const [name, ...rest] = cmd.split(/\s+/);
    const arg = rest.join(" ");
    if (name === "cat") return FILES[arg] ?? [arg ? `cat: ${arg}: no such file` : "Usage: cat <file>"];
    if (name === "hint") return hint(arg);
    if (name === "flag") return submit(arg, PROFILE.email);
    if (cmd.startsWith("goto ")) {
      const id = cmd.slice(5).trim();
      if (!SECTIONS.includes(id)) return [`No section called "${id}". Try: ${SECTIONS.join(", ")}`];
      onClose();
      navigate(`/#${id}`);
      return [];
    }
    return [`Command not found: ${cmd}. Type "help" to list commands.`];
  };

  const run = async (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    setInput("");
    if (!cmd) return;
    setHistory((h) => {
      cursor.current = h.length + 1;
      return [...h, cmd];
    });
    if (cmd === "clear") return setLines([]);
    setLines((p) => [...p, { input: true, text: cmd }]);
    const out = (await exec(cmd)).map((text) => ({ text }));
    setLines((p) => [...p, ...out].slice(-80));
  };

  const recall = (step: number) => {
    const next = Math.min(Math.max(cursor.current + step, 0), history.length);
    cursor.current = next;
    setInput(history[next] ?? "");
  };

  return (
    <dialog ref={dialog} className="terminal" aria-label="Terminal" onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <div className="terminal-inner">
        <div className="terminal-bar">
          <span>ricky@portfolio</span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close terminal"><X size={18} /></button>
        </div>
        <div ref={body} className="terminal-body" aria-live="polite">
          {lines.map((l, i) => (
            <p key={i} className={l.input ? "is-input" : undefined}>{l.input ? `$ ${l.text}` : l.text}</p>
          ))}
        </div>
        <div className="terminal-quick">
          {QUICK.map((c) => <button key={c} type="button" onClick={() => run(c)}>{c}</button>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); run(input); }}>
          <span aria-hidden>$</span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                recall(e.key === "ArrowUp" ? -1 : 1);
              }
            }}
            aria-label="Command"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
        </form>
      </div>
    </dialog>
  );
};

export default Terminal;
