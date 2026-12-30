import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import { BLOGS } from "@/data/blogs";
import { PROFILE } from "@/data/profile";
import { PROJECTS } from "@/data/projects";
import { SOCIAL_LINKS } from "@/data/social";

type Item = { id: string; label: string; kind: string; words?: string; run: () => void };

const SECTIONS = ["Work", "Experience", "Toolbox", "Writing", "Contact"];

/** Ctrl + K: jump to any section, project or post, or run a quick action. */
const CommandMenu = ({ onClose, onTerminal }: { onClose: () => void; onTerminal?: () => void }) => {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
    d?.querySelector("input")?.focus();
  }, []);

  const items = useMemo<Item[]>(() => {
    const go = (to: string) => () => { onClose(); navigate(to); };
    const open = (url: string) => () => { onClose(); window.open(url, "_blank", "noopener"); };
    const copyEmail = async () => {
      try {
        await navigator.clipboard.writeText(PROFILE.email);
        setCopy("copied");
      } catch {
        setCopy("failed");
      }
    };
    return [
      ...SECTIONS.map((s) => ({ id: `s-${s}`, label: s, kind: "Section", run: go(`/#${s.toLowerCase()}`) })),
      { id: "resume", label: "Open résumé", kind: "Action", words: "resume cv pdf", run: open(PROFILE.resume) },
      { id: "email", label: "Copy email address", kind: "Action", words: `contact mail ${PROFILE.email}`, run: copyEmail },
      ...(onTerminal ? [{ id: "terminal", label: "Open terminal", kind: "Action", words: "shell challenge flag", run: () => { onClose(); onTerminal(); } }] : []),
      ...PROJECTS.map((p) => ({ id: `p-${p.code}`, label: p.title, kind: "Project", words: p.tags.join(" "), run: go(`/#project-${p.code}`) })),
      ...BLOGS.map((b) => ({ id: `b-${b.id}`, label: b.title, kind: "Post", words: `blog ${b.description}`, run: go(`/blog/${b.id}`) })),
      ...SOCIAL_LINKS.filter((s) => s.label !== "Email").map((s) => ({ id: `l-${s.label}`, label: s.label, kind: "Link", words: "social profile", run: open(s.href) })),
    ];
  }, [navigate, onClose, onTerminal]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (text: string) => words.every((w) => text.toLowerCase().includes(w));
  // Names first, then anything that only matches on its tools or description.
  const byName = items.filter((i) => matches(i.label));
  const found = [...byName, ...items.filter((i) => !byName.includes(i) && matches(`${i.label} ${i.kind} ${i.words ?? ""}`))];
  const current = found[Math.min(active, found.length - 1)];

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [active, query]);

  const label = (i: Item) =>
    i.id !== "email" || copy === "idle" ? i.label : copy === "copied" ? "Email address copied" : `Couldn't copy. It's ${PROFILE.email}`;

  return (
    <dialog ref={dialog} className="terminal menu" aria-label="Search this site" onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <div className="menu-search">
        <Search size={20} aria-hidden />
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || !found.length) return;
            const at = Math.min(active, found.length - 1);
            if (e.key === "ArrowDown") setActive((at + 1) % found.length);
            else if (e.key === "ArrowUp") setActive((at - 1 + found.length) % found.length);
            else if (e.key === "Enter") current?.run();
            else return;
            e.preventDefault();
          }}
          role="combobox"
          aria-expanded
          aria-controls="menu-list"
          aria-activedescendant={current ? `menu-${current.id}` : undefined}
          aria-label="Search projects, posts and actions"
          placeholder="Search projects, posts and actions"
          autoComplete="off"
          spellCheck={false}
        />
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search"><X size={18} /></button>
      </div>
      <ul ref={list} id="menu-list" role="listbox" aria-label="Results">
        {found.map((i) => (
          <li key={i.id} id={`menu-${i.id}`} role="option" aria-selected={i === current} onPointerMove={() => setActive(found.indexOf(i))} onClick={i.run}>
            {label(i)}
            <span>{i.kind}</span>
          </li>
        ))}
      </ul>
      <p className="menu-empty" role="status">
        {!found.length ? `Nothing matches "${query}". Try a project or a tool, like Python.` : copy === "copied" ? "Email address copied" : ""}
      </p>
    </dialog>
  );
};

export default CommandMenu;
