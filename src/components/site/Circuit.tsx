import { useEffect, useRef } from "react";
import { reducedMotion } from "./useInView";

type Pt = [number, number];
type Trace = { pts: Pt[]; len: number };

const CELL = 30;
const FRAME = 1000 / 40;

/** Small seeded generator, so the layout is the same on every visit. */
const rng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

/** Horizontal runs with 45° jogs, never sharing a grid cell. */
const route = (w: number, h: number): Trace[] => {
  const rand = rng(77);
  const used = new Set<string>();
  const cols = Math.ceil(w / CELL);
  const rows = Math.ceil(h / CELL);
  const out: Trace[] = [];
  for (let n = 0; n < (cols * rows) / 9; n++) {
    let x = Math.floor(rand() * cols);
    let y = Math.floor(rand() * rows);
    if (used.has(`${x},${y}`)) continue;
    const pts: Pt[] = [[x * CELL, y * CELL]];
    used.add(`${x},${y}`);
    for (let s = 0; s < 6 + rand() * 16; s++) {
      const dy = rand() < 0.22 ? (rand() < 0.5 ? -1 : 1) : 0;
      if (used.has(`${x + 1},${y + dy}`)) break;
      x += 1;
      y += dy;
      used.add(`${x},${y}`);
      pts.push([x * CELL, y * CELL]);
    }
    if (pts.length < 4) continue;
    const len = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
    out.push({ pts, len });
  }
  return out;
};

const at = (t: Trace, d: number): Pt => {
  for (let i = 1; i < t.pts.length; i++) {
    const [ax, ay] = t.pts[i - 1];
    const [bx, by] = t.pts[i];
    const seg = Math.hypot(bx - ax, by - ay);
    if (d <= seg) return [ax + ((bx - ax) * d) / seg, ay + ((by - ay) * d) / seg];
    d -= seg;
  }
  return t.pts[t.pts.length - 1];
};

/** Hero backdrop: traces painted once, with a few red signals drawn over them.
 *  The loop stops whenever the hero is off screen or the tab is hidden. */
const Circuit = () => {
  const base = useRef<HTMLCanvasElement>(null);
  const live = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const b = base.current!;
    const l = live.current!;
    const bc = b.getContext("2d")!;
    const lc = l.getContext("2d")!;
    const still = reducedMotion();
    let pulses: { t: Trace; d: number; v: number }[] = [];
    let raf = 0;
    let last = 0;
    let visible = true;
    let width = 0;

    const layout = () => {
      const w = b.clientWidth;
      const h = b.clientHeight;
      if (!w || (w === width && b.height)) return;
      width = w;
      for (const c of [b, l]) {
        c.width = w;
        c.height = h;
      }
      const traces = route(w, h);
      bc.strokeStyle = "#26262b";
      bc.lineWidth = 1.5;
      for (const { pts } of traces) {
        bc.beginPath();
        pts.forEach(([x, y], i) => (i ? bc.lineTo(x, y) : bc.moveTo(x, y)));
        bc.stroke();
        for (const [x, y] of [pts[0], pts[pts.length - 1]]) {
          bc.beginPath();
          bc.arc(x, y, 3.5, 0, 7);
          bc.fillStyle = "#000";
          bc.fill();
          bc.stroke();
        }
      }
      const long = traces.filter((t) => t.len > 180);
      const count = Math.min(long.length, w < 700 ? 7 : 16);
      pulses = Array.from({ length: count }, (_, i) => ({
        t: long[Math.floor((i * long.length) / count)],
        d: -i * 70,
        v: 110 + (i % 4) * 35,
      }));
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < FRAME) return;
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      lc.clearRect(0, 0, l.width, l.height);
      lc.lineCap = "round";
      for (const p of pulses) {
        p.d += p.v * dt;
        if (p.d > p.t.len + 60) p.d = -120;
        for (let k = 0; k < 6; k++) {
          const from = p.d - k * 9;
          if (from < 9 || from > p.t.len) continue;
          const [x1, y1] = at(p.t, from);
          const [x2, y2] = at(p.t, from - 9);
          lc.strokeStyle = k === 0 ? "#fff" : `rgba(255,38,61,${1 - k / 6})`;
          lc.lineWidth = 2.5;
          lc.beginPath();
          lc.moveTo(x1, y1);
          lc.lineTo(x2, y2);
          lc.stroke();
        }
      }
    };

    const sync = () => {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden && !still) raf = requestAnimationFrame(draw);
    };

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(b);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(b);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div className="circuit" aria-hidden>
      <canvas ref={base} />
      <canvas ref={live} />
    </div>
  );
};

export default Circuit;
