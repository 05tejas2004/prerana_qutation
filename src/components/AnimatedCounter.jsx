import React, { useState, useEffect, useRef } from "react";

export default function AnimatedCounter({ value, duration = 1000, prefix = "", suffix = "", className = "" }) {
  const [display, setDisplay] = useState(0);
  const prevValue = useRef(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const target = typeof value === "number" ? value : parseFloat(String(value).replace(/[^0-9.-]/g, "")) || 0;
    if (target === prevValue.current) {
      setDisplay(target);
      return;
    }
    const start = prevValue.current;
    const diff = target - start;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        prevValue.current = target;
      }
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [value, duration]);

  const formatted = typeof value === "string" && !/^-?\d/.test(value) ? value : display.toLocaleString("en-IN");

  return <span className={className}>{prefix}{formatted}{suffix}</span>;
}