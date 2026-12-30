import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { SOCIAL_LINKS } from "@/data/social";
import { useInView } from "./useInView";

/** Traces running in from the edge of the page to a connector. */
const TRACES = [
  "M640 40 H420 L330 130 H150",
  "M640 90 H450 L370 170 H150",
  "M640 140 H480 L410 210 H150",
  "M640 360 H480 L410 290 H150",
  "M640 410 H450 L370 330 H150",
  "M640 460 H420 L330 370 H150",
  "M640 250 H150",
];

const Traces = () => {
  const [ref, onScreen] = useInView<SVGSVGElement>();
  return (
    <svg ref={ref} className={onScreen ? "contact-art is-on" : "contact-art"} viewBox="0 0 640 500" aria-hidden>
      {TRACES.map((d) => (
        <g key={d}>
          <path d={d} pathLength={100} />
          <path className="pulse" d={d} pathLength={100} />
        </g>
      ))}
      <rect className="plug" x="96" y="100" width="54" height="300" />
      {[130, 170, 210, 250, 290, 330, 370].map((y) => <rect key={y} className="pin" x="112" y={y - 7} width="38" height="14" />)}
    </svg>
  );
};

const Contact = () => {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2500);
  };

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <Traces />
      <div className="wrap">
        <h2 id="contact-title">Have something to build, test or secure?</h2>
        <div className="contact-mail">
          <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
          <button type="button" className="btn btn-dark" onClick={copy}>
            {state === "copied" ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
            <span aria-live="polite">
              {state === "copied" ? "Copied" : state === "failed" ? "Select the address to copy it" : "Copy email"}
            </span>
          </button>
        </div>
        <ul className="contact-links">
          {SOCIAL_LINKS.filter((s) => s.label !== "Email").map(({ label, href, icon: Icon }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} data-tip={label}>
                <Icon size={24} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Contact;
