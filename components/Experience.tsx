"use client";

import { useEffect, useRef } from "react";

/**
 * Mounts the fixed WebGL stage (courier box, hero phone, the city map) and the
 * scroll choreography. The page is fully readable without it.
 */
export function Experience() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    let stop: (() => void) | undefined;
    import("@/lib/experience").then(({ start }) => {
      if (cancelled || !ref.current) return;
      stop = start(ref.current);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return <canvas id="stage" ref={ref} aria-hidden="true" />;
}
