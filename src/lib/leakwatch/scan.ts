import { ALLOWLIST_PATTERNS, PATTERNS, type Severity } from "./rules";

export type Finding = {
  ruleId: string;
  ruleName: string;
  severity: Severity;
  tip: string;
  line: number;
  match: string;
};

const ORDER: Severity[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

const mask = (s: string) => (s.length <= 8 ? "****" : `${s.slice(0, 4)}****${s.slice(-2)}`);

/** Same behaviour as scanContent() in the LeakWatch CLI, sorted by severity like its report. */
export function scan(content: string): Finding[] {
  const lines = content.split("\n");
  const findings: Finding[] = [];

  for (const rule of PATTERNS) {
    const seen = new Set<number>();
    let count = 0;
    for (const m of content.matchAll(new RegExp(rule.pattern.source, rule.pattern.flags.replace("g", "") + "g"))) {
      if (ALLOWLIST_PATTERNS.some((p) => p.test(m[0]))) continue;
      const line = content.slice(0, m.index).split("\n").length;
      if (/^(\/\/|#|\*|<!--)/.test(lines[line - 1].trim())) continue;
      if (rule.minCount && ++count < rule.minCount) continue;
      if (seen.has(line)) continue;
      seen.add(line);
      findings.push({
        ruleId: rule.id,
        ruleName: rule.name,
        severity: rule.severity,
        tip: rule.tip ?? rule.description,
        line,
        match: mask(m[0]),
      });
    }
  }
  return findings.sort((a, b) => ORDER.indexOf(a.severity) - ORDER.indexOf(b.severity));
}
