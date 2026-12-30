import type { World } from "./skills";

/** Simulated attacks for the hero board, one per chip. `steps` are attack, detection, outcome. */
export const ATTACKS: Record<World["key"], { title: string; steps: [string, string, string] }> = {
  cyber: {
    title: "Password spraying",
    steps: ["Someone tries one common password on many accounts.", "The failed logins line up into a single pattern.", "The source is blocked and no account is opened."],
  },
  build: {
    title: "SQL injection",
    steps: ["A login form receives ' OR 1=1 -- as a username.", "The input is handled as text, never as a command.", "The login fails and the attempt is logged."],
  },
  ai: {
    title: "Prompt injection",
    steps: ["A web page tells an AI agent to reveal its secrets.", "The page is treated as data, not as instructions.", "The request is refused and nothing leaks."],
  },
  hardware: {
    title: "Fake Wi-Fi access point",
    steps: ["A rogue device copies the network's name.", "The Raspberry Pi sees an unknown device using it.", "The fake is flagged and an alert goes to Telegram."],
  },
};

export const STEP_LABELS = ["Attack", "Detected", "Blocked"];
