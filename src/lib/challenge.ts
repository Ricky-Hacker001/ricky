/** Terminal challenge. Only hashes of the flags live here, so reading this file is not a shortcut. */
const HASHES = [
  "a9b0b60418db572c1a5c6918fae38d311196b880b6e37eb2d7e27cec24a5ee5d",
  "85124dde15db0e7e572f69da07ac0144fb1c27a4c47e19573a4db69b54797574",
  "738b8fcfca5679d874f3ea06fc07f101719b13a8dbd6ebfce7de60fedaef114c",
];
const STORE = "ricky.flags";

export const FILES: Record<string, string[]> = {
  "about.txt": ["Security, software, AI and hardware. Run whoami for the long version."],
  ".challenge": [
    "Three flags are hidden on this site. Each one looks like ricky{...}",
    "1. Crawlers get their instructions before anyone else arrives.",
    "2. The board has one light, and it is spelling a word. Put it in the braces, lowercase.",
    "3. vault.enc is locked with that same word.",
    "Submit one with: flag ricky{...}",
    "Stuck? Try hint 1, hint 2 or hint 3. Check progress with: status",
  ],
  "vault.enc": [
    "0708111f0c1a1c110304002b070e1e182a181d01073e1d031b3e11060c11061b08",
  ],
};

export const hint = (n: string): string[] => {
  switch (n) {
    case "1":
      return ["Search engines check one text file at the root of every site. The odd-looking comment in it is base64."];
    case "2":
      return [
        "Short blink, long blink: that's Morse code. Watch the red light at the top of the hero board.",
        ...(window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? ["Your device has motion turned off, so here is what it blinks: ..-  .-  .-.  -"]
          : []),
      ];
    case "3":
      return ["The vault is hex. Turn it into bytes, then XOR them with the word from flag 2, repeating it as needed."];
    default:
      return ["Usage: hint 1, hint 2 or hint 3"];
  }
};

let memory: number[] = [];

const found = (): number[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORE) ?? "[]");
    return Array.isArray(saved) ? HASHES.map((_, i) => i).filter((i) => saved.includes(i)) : memory;
  } catch {
    return memory;
  }
};

const save = (list: number[]) => {
  memory = list;
  try {
    localStorage.setItem(STORE, JSON.stringify(list));
  } catch {
    /* private mode: progress lasts until the page closes */
  }
};

const progress = (list: number[]) => `Flags found: ${HASHES.map((_, i) => (list.includes(i) ? `[${i + 1}]` : "[ ]")).join(" ")}`;

const won = (email: string) => [
  "All three. You read the docs, watched the hardware and broke the crypto.",
  `Tell Ricky how you did it: ${email}, subject "Board cleared".`,
];

export const status = (email: string) => {
  const list = found();
  return [progress(list), ...(list.length === HASHES.length ? won(email) : [])];
};

export const submit = async (flag: string, email: string): Promise<string[]> => {
  if (!/^ricky\{.+\}$/.test(flag)) return ["Usage: flag ricky{...}"];
  if (!window.crypto?.subtle) return ["Flags can only be checked over HTTPS."];
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(flag));
  const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const i = HASHES.indexOf(hex);
  if (i < 0) return ["Not a flag. Keep looking."];
  const before = found();
  if (before.includes(i)) return [`You already have flag ${i + 1}.`, progress(before)];
  const list = [...before, i].sort();
  save(list);
  return [`Flag ${i + 1} accepted.`, progress(list), ...(list.length === HASHES.length ? won(email) : [])];
};
