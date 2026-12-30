import { Suspense, lazy, useCallback, useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import { PROFILE } from "@/data/profile";
import Header from "./Header";

const CommandMenu = lazy(() => import("./CommandMenu"));

/** Scroll position of each history entry, so Back and Forward return to where the reader was. */
const positions = new Map<string, number>();
let lastPath: string | null = null;

/** Page frame: skip link, header, footer and hash/route scrolling. */
const Shell = ({ children, onTerminal }: { children: ReactNode; onTerminal?: () => void }) => {
  const { pathname, hash, key } = useLocation();

  const type = useNavigationType();
  const entry = `${key} ${pathname}${hash}`;

  useEffect(() => {
    const first = lastPath === null;
    const samePage = lastPath === pathname;
    lastPath = pathname;
    const saved = positions.get(entry);
    if (type === "POP" && !first && !samePage && saved !== undefined) window.scrollTo({ top: saved, behavior: "instant" });
    else if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    // On a first load, reload or same-page Back, the browser restores the position itself.
    else if (type !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash, key, type, entry]);

  useEffect(() => {
    const save = () => {
      // The address changes just before the page does; ignore scrolls in between.
      if ((window.history.state?.key ?? "default") === key) positions.set(entry, window.scrollY);
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [entry, key]);

  const [menu, setMenu] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      // Leave the terminal alone if it is open.
      if (!document.querySelector("dialog[open]:not(.menu)")) setMenu((m) => !m);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div id="top">
      <a href="#main" className="skip-link">Skip to content</a>
      <Header onTerminal={onTerminal} onSearch={() => setMenu(true)} />
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="footer">
        <div className="wrap">
          <p>© {new Date().getFullYear()} {PROFILE.name}</p>
          <p>{PROFILE.location}</p>
          <a href="#top" className="to-top">Back to top <ArrowUp size={16} aria-hidden /></a>
        </div>
      </footer>
      {menu && (
        <Suspense fallback={null}>
          <CommandMenu onClose={closeMenu} onTerminal={onTerminal} />
        </Suspense>
      )}
    </div>
  );
};

export default Shell;
