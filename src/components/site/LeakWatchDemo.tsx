import { useDeferredValue, useMemo, useRef, useState } from "react";
import { scan } from "@/lib/leakwatch/scan";
import { useInView } from "./useInView";

const MAX = 10000;

/* Every value is fake. Split strings keep repository secret scanners quiet. */
const LEAKY = `const db = {
  user: "admin",
  password: "not-a-real-one",
};

const aws = { id: "${"AKIA" + "IOSFODNN7EXAMPLE"}" };
const pay = "${"rzp_" + "live_" + "FAKE0000000000"}";

const testUser = {
  aadhaar: "2345 6789 0123",
  pan: "ABCDE1234F",
  upi: "fake.user.000@okaxis",
};
`;

const CLEAN = `const db = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
};

const aws = { id: process.env.AWS_KEY_ID };
const pay = process.env.RAZORPAY_ID;
`;

const LeakWatchDemo = () => {
  const [code, setCode] = useState(LEAKY);
  const deferred = useDeferredValue(code);
  const findings = useMemo(() => scan(deferred), [deferred]);
  // Loading an example replays the scan; typing does not.
  const [run, setRun] = useState(0);
  const [grid, seen] = useInView<HTMLDivElement>(true, "0px 0px -35% 0px");
  const load = (example: string) => { setCode(example); setRun((r) => r + 1); };
  const editor = useRef<HTMLTextAreaElement>(null);

  // The CLI stops a push only for critical and high findings.
  const blocked = findings.some((f) => f.severity === "CRITICAL" || f.severity === "HIGH");
  const count = `${findings.length} ${findings.length === 1 ? "finding" : "findings"}`;
  const verdict = !deferred.trim()
    ? "Nothing to scan yet"
    : blocked
      ? `Push blocked: ${count}`
      : findings.length
        ? `Push allowed, but review ${count}`
        : "No secrets found. Safe to push";

  const showLine = (n: number) => {
    const el = editor.current;
    if (!el) return;
    const lines = code.split("\n");
    const start = lines.slice(0, n - 1).join("\n").length + (n > 1 ? 1 : 0);
    el.focus({ preventScroll: true });
    el.setSelectionRange(start, start + (lines[n - 1]?.length ?? 0));
    el.scrollTop = (n - 4) * (el.scrollHeight / Math.max(lines.length, 1));
    el.scrollIntoView({ block: "nearest" });
  };

  return (
    <>
      <div className="demo-head">
        <div>
          <h4>Try it on your own code</h4>
          <p id="demo-note">The CLI's real rules, running in this tab. Nothing you paste leaves your browser.</p>
        </div>
        <div className="demo-actions">
          <button type="button" onClick={() => load(LEAKY)}>Leaky example</button>
          <button type="button" onClick={() => load(CLEAN)}>Fixed example</button>
          <button type="button" onClick={() => { setCode(""); editor.current?.focus(); }}>Clear</button>
        </div>
      </div>
      <div ref={grid} className="demo-grid">
        <div className="editor">
          <textarea
            ref={editor}
            value={code}
            maxLength={MAX}
            onChange={(e) => setCode(e.target.value)}
            aria-label="Code to scan"
            aria-describedby="demo-note"
            placeholder="Paste code here"
            spellCheck={false}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
          />
          {seen && <span key={run} className="scanline" aria-hidden />}
        </div>
        <div className="demo-out">
          <p className={blocked ? "verdict is-blocked" : "verdict"} role="status">{verdict}</p>
          {findings.length > 0 ? (
            <ul key={run} className={seen ? "findings is-on" : "findings"}>
              {findings.map((f, i) => (
                <li key={i}>
                  <button type="button" onClick={() => showLine(f.line)}>
                    <strong>{f.ruleName}</strong>
                    <span className={f.severity === "LOW" ? "sev sev-low" : "sev"}>
                      {f.severity[0] + f.severity.slice(1).toLowerCase()}
                    </span>
                    {" on line "}{f.line}: <code>{f.match}</code>
                    <small>{f.tip}</small>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Run it on a whole project with <code>npx leakwatch scan</code></p>
          )}
        </div>
      </div>
    </>
  );
};

export default LeakWatchDemo;
