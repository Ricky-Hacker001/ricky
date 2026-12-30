import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Search, SquareTerminal, X } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { reducedMotion } from "./useInView";

const LINKS = [
  { label: "Work", to: "/#work" },
  { label: "Experience", to: "/#experience" },
  { label: "Toolbox", to: "/#toolbox" },
  { label: "Writing", to: "/blog" },
  { label: "Contact", to: "/#contact" },
];

/** The nav label for whatever crosses the middle of the screen. */
const useCurrent = () => {
  const { pathname } = useLocation();
  const [section, setSection] = useState("");

  useEffect(() => {
    setSection("");
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) =>
          setSection((s) => (e.isIntersecting ? e.target.id : s === e.target.id ? "" : s))
        ),
      { rootMargin: "-45% 0px -55% 0px" }
    );
    LINKS.forEach((l) => {
      const el = document.getElementById(l.label.toLowerCase());
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [pathname]);

  return pathname.startsWith("/blog") ? "writing" : section;
};

/** Scroll distance over which the bar turns into the island. */
const MORPH = 160;

/**
 * Feeds the stylesheet two numbers from 0 to 1: `--island`, how far the bar has
 * turned into a floating pill, and `--read`, how far down the page the reader is.
 */
const useIsland = () => {
  const ref = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const y = Math.max(window.scrollY, 0);
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const t = reducedMotion() ? Number(y > 8) : Math.min(y / MORPH, 1);
      const island = t * t * (3 - 2 * t);
      el.style.setProperty("--island", island.toFixed(4));
      el.style.setProperty("--read", end > 8 ? Math.min(y / (end - 1), 1).toFixed(4) : "0");
      el.classList.toggle("is-island", island > 0.5);
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    // The page also gets taller or shorter as parts open and load.
    const size = new ResizeObserver(queue);
    size.observe(document.body);
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [pathname]);

  return ref;
};

const Header = ({ onTerminal, onSearch }: { onTerminal?: () => void; onSearch: () => void }) => {
  const [open, setOpen] = useState(false);
  const current = useCurrent();
  const header = useIsland();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header ref={header} className="header">
      <div className="island">
      <div className="wrap header-row">
        <Link to="/#top" className="brand" onClick={() => setOpen(false)}>
          Ricky
        </Link>
        <nav id="site-nav" className={open ? "nav is-open" : "nav"} aria-label="Main">
          {LINKS.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              aria-current={l.label.toLowerCase() === current ? "true" : undefined}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          <a href={PROFILE.resume} target="_blank" rel="noopener noreferrer">
            Résumé
          </a>
        </nav>
        <button type="button" className="icon-btn search-btn" onClick={onSearch} aria-label="Search" aria-keyshortcuts="Control+K Meta+K" title="Search (Ctrl + K)">
          <Search size={20} aria-hidden />
          <kbd aria-hidden>Ctrl K</kbd>
        </button>
        {onTerminal && (
          <button type="button" className="icon-btn" onClick={onTerminal} aria-label="Open terminal" title="Open terminal">
            <SquareTerminal size={20} />
          </button>
        )}
        <button
          type="button"
          className="icon-btn menu-btn"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      </div>
    </header>
  );
};

export default Header;
