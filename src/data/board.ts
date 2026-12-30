/** Hero board: which projects each discipline connects to (ids match PROJECT_DETAILS). */
import type { World } from "./skills";

export const WORLD_LABELS: Record<World["key"], string> = {
  cyber: "Security",
  build: "Software",
  ai: "AI",
  hardware: "Hardware",
};

export const WORLD_PROJECTS: Record<World["key"], string[]> = {
  cyber: ["01", "02", "03"],
  build: ["05", "07", "08"],
  ai: ["04"],
  hardware: ["03", "04"],
};

/** Signal flow for each project's block diagram, keyed by project code. */
export type Flow = { inputs: string[]; core: string; outputs: string[] };

export const PROJECT_FLOWS: Record<string, Flow> = {
  "01": { inputs: ["Passive recon", "Vulnerability scan", "Hash utilities"], core: "Open Cobra CLI", outputs: ["Automated report"] },
  "02": { inputs: ["API keys", "Passwords", "Aadhaar, PAN, UPI"], core: "Pre-push git hook", outputs: ["Caught before push"] },
  "03": { inputs: ["Wi-Fi packets", "Ultrasonic sensor", "Pi Camera"], core: "Raspberry Pi 4", outputs: ["Telegram alert", "Web dashboard"] },
  "04": { inputs: ["Voice", "Gesture", "Sensors"], core: "Pi 4 + Arduino Mega", outputs: ["Visitor guidance", "Movement"] },
  "05": { inputs: ["React app"], core: "Express gateway", outputs: ["Catalog", "Orders", "Ratings", "Notifications"] },
  "06": { inputs: ["Linux desktop"], core: "Local network", outputs: ["Android phone"] },
};

const SMALL = new Set(["and", "of", "the"]);
/** "JAN 2026 — MAY 2026" → "Jan 2026 to May 2026" */
export const formatPeriod = (s: string) =>
  s
    .toLowerCase()
    .replace(/\s+—\s+/g, " to ")
    .replace(/\b[a-z]+/g, (w) => (w === "to" || SMALL.has(w) ? w : w[0].toUpperCase() + w.slice(1)));
