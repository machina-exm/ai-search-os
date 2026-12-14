"use client";

import { useEffect, useState } from "react";

import { useCountUp } from "@/hooks/use-count-up";

/**
 * `useCountUp` that also rolls in from zero on mount: the first frame shows 0
 * and the next one starts the count to `target`. After that it follows every
 * change like `useCountUp` does (a merged PR rolls the total up by one).
 */
export function useCountIn(target: number, duration = 900) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setArmed(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return useCountUp(armed ? target : 0, duration);
}

/** True one frame after mount, for CSS transitions that should play on entrance. */
export function useEntered() {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return entered;
}
