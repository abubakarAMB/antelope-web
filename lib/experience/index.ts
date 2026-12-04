import { initScroll } from "./scroll";
import { Stage, type SharedState } from "./stage";

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Boots the WebGL stage and the scroll choreography. Returns a cleanup. */
export function start(canvas: HTMLCanvasElement): () => void {
  const root = document.documentElement;
  root.classList.add("js");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state: SharedState = { turn: 0, how: 0, hero: 0, reduced };

  const stopScroll = initScroll(state);

  let stage: Stage | null = null;
  if (webglAvailable()) {
    stage = new Stage(canvas, state);
    stage.init().catch((err) => {
      console.error(err);
      root.classList.add("no-webgl");
    });
  } else {
    root.classList.add("no-webgl");
  }

  return () => {
    stopScroll();
    stage?.dispose();
  };
}
