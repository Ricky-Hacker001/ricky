import { useLayoutEffect, useRef } from "react";
import { reducedMotion } from "./useInView";

const GLYPHS = "01<>/{}[]#$%&*+=?";

/** Decrypts a headline once on load. The real words keep their space, so nothing reflows. */
const Decode = ({ text }: { text: string }) => {
  const root = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    // On a slow connection the headline is already being read, so leave it alone.
    if (!el || reducedMotion() || performance.now() > 2000) return;
    const words = [...el.querySelectorAll<HTMLElement>(".decode-word")];
    const total = text.length;
    let step = 0;
    el.classList.add("is-decoding");
    const tick = () => {
      step += 1;
      let offset = 0;
      for (const w of words) {
        const real = w.dataset.word!;
        w.dataset.fake = [...real]
          .map((c, i) => (offset + i < step * 2.4 ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join("");
        offset += real.length;
      }
      if (step * 2.4 > total) stop();
    };
    const id = window.setInterval(tick, 40);
    const stop = () => {
      window.clearInterval(id);
      el.classList.remove("is-decoding");
    };
    tick();
    return stop;
  }, [text]);

  return (
    <span ref={root}>
      {text.split(" ").map((w, i) => (
        <span key={i}>
          {i > 0 && " "}
          <span className="decode-word" data-word={w}><span>{w}</span></span>
        </span>
      ))}
    </span>
  );
};

export default Decode;
