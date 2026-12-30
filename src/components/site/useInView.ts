import { useEffect, useRef, useState } from "react";

/** True while the element is on screen; with `once`, stays true after the first sighting. */
export function useInView<T extends Element>(once = false, rootMargin = "0px") {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting && once) io.disconnect();
      },
      { rootMargin }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [once, rootMargin]);

  return [ref, inView] as const;
}

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
