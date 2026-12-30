import { useEffect, useRef } from "react";
import Prism from "prismjs";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";

/** Syntax-highlighted code block; token colours live in index.css. */
const CodeBlock = ({ code, language = "cpp" }: { code: string; language?: string }) => {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (ref.current) Prism.highlightElement(ref.current);
  }, [code]);

  return (
    <pre tabIndex={0}>
      <code ref={ref} className={`language-${language}`}>
        {code}
      </code>
    </pre>
  );
};

export default CodeBlock;
