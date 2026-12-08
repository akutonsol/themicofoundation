"use client";
import { useEffect, useRef, useState } from "react";

// Counts from the previous value to the new one when it changes (e.g. a live
// donation arrives). The first render shows the value as-is.
export default function AnimatedNumber({ value = 0, prefix = "", duration = 900 }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let raf;
    const t0 = performance.now();
    const step = now => {
      const p = reduced ? 1 : Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(start + (value - start) * eased));
      if (p < 1) raf = requestAnimationFrame(step);
      else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); from.current = value; };
  }, [value, duration]);
  return <span style={{ fontVariantNumeric: "tabular-nums" }}>{prefix}{shown.toLocaleString()}</span>;
}
