import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource/chakra-petch/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./index.css";
import App from "./App.tsx";

console.info("Looking under the hood? Open the terminal in the header and run: ls -a");

const root = document.getElementById("root")!;
const here = window.location.pathname.replace(/(.)\/$/, "$1");

// Built pages arrive as HTML (scripts/prerender.mjs). Take that over when it belongs to this address.
if (root.dataset.page === here || root.dataset.page === "404") {
  const start = () => hydrateRoot(root, <App />);
  // Let the browser show the page before the scripts start. Hidden tabs never paint, so don't wait there.
  if (document.hidden) start();
  else requestAnimationFrame(() => setTimeout(start));
} else {
  root.textContent = "";
  createRoot(root).render(<App />);
}
