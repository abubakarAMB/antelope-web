import * as THREE from "three";

export const BRAND = {
  navy: "#121A5B",
  navyDark: "#0C1245",
  navy2: "#1B2788",
  navyLight: "#7883D8",
  orange: "#FF993F",
  orangeDark: "#F87500",
  orangeLight: "#FFC38F",
  purple: "#800080",
  purpleLight: "#B04BB0",
  grey: "#F9F9F9",
  green: "#1E8E5A",
} as const;

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  return { c, ctx };
}

function toTexture(c: HTMLCanvasElement, renderer: THREE.WebGLRenderer) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}

/** Corrugated board: flat brand orange with faint fibre and a soft edge fold. */
function board(ctx: CanvasRenderingContext2D, w: number, h: number, base: string, seed = 1) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  let s = seed * 9301;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rnd() > 0.5 ? "#ffffff" : "#8a3d00";
    ctx.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1);
  }
  ctx.globalAlpha = 1;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "rgba(255,255,255,0.10)");
  g.addColorStop(0.5, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(120,50,0,0.10)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawContained(ctx: CanvasRenderingContext2D, img: HTMLImageElement, cx: number, cy: number, maxW: number, maxH: number) {
  const r = Math.min(maxW / img.width, maxH / img.height);
  const w = img.width * r;
  const h = img.height * r;
  ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
}

export type BoxTextures = {
  front: THREE.Texture;
  side: THREE.Texture;
  plain: THREE.Texture;
  inner: THREE.Texture;
  tape: THREE.Texture;
};

/** Faces for the Antelope courier box. The logo is printed flat on the board, never distorted. */
export async function makeBoxTextures(renderer: THREE.WebGLRenderer): Promise<BoxTextures> {
  const [logo, mark] = await Promise.all([loadImage("/brand/logo-navy.png"), loadImage("/brand/mark-navy.png")]);

  const front = canvas(1024, 768);
  board(front.ctx, 1024, 768, BRAND.orange, 2);
  drawContained(front.ctx, logo, 512, 400, 640, 260);

  const side = canvas(768, 768);
  board(side.ctx, 768, 768, BRAND.orange, 3);
  drawContained(side.ctx, mark, 384, 400, 300, 380);

  const plain = canvas(512, 512);
  board(plain.ctx, 512, 512, BRAND.orange, 4);

  const inner = canvas(512, 512);
  board(inner.ctx, 512, 512, "#E98A33", 5);
  inner.ctx.fillStyle = "rgba(90,35,0,0.18)";
  inner.ctx.fillRect(0, 0, 512, 512);

  const tape = canvas(256, 64);
  tape.ctx.fillStyle = BRAND.navy;
  tape.ctx.fillRect(0, 0, 256, 64);
  tape.ctx.fillStyle = "rgba(255,255,255,0.08)";
  tape.ctx.fillRect(0, 6, 256, 6);
  for (let x = 12; x < 256; x += 56) drawContained(tape.ctx, await whiteMark(), x + 20, 34, 30, 36);

  return {
    front: toTexture(front.c, renderer),
    side: toTexture(side.c, renderer),
    plain: toTexture(plain.c, renderer),
    inner: toTexture(inner.c, renderer),
    tape: toTexture(tape.c, renderer),
  };
}

let whiteMarkPromise: Promise<HTMLImageElement> | null = null;
function whiteMark() {
  whiteMarkPromise ??= loadImage("/brand/mark-white.png");
  return whiteMarkPromise;
}

/** An app screen with rounded corners and the island, for the 3D phone. */
export async function makeScreenTexture(renderer: THREE.WebGLRenderer, src: string) {
  const img = await loadImage(src);
  const w = 585;
  const h = 1266;
  const { c, ctx } = canvas(w, h);
  const r = 70;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, r);
  ctx.clip();
  ctx.drawImage(img, 0, 0, w, h);
  ctx.fillStyle = "#05071f";
  ctx.beginPath();
  ctx.roundRect(w / 2 - 92, 22, 184, 52, 26);
  ctx.fill();
  return toTexture(c, renderer);
}

/** Soft radial dot, used for glows and contact shadows. */
export function makeGlowTexture(renderer: THREE.WebGLRenderer, color: string) {
  const { c, ctx } = canvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return toTexture(c, renderer);
}

/** A label for a product (rice bag, carton): brand band and a small mark. */
export async function makeLabelTexture(renderer: THREE.WebGLRenderer, base: string, band: string) {
  const mark = await whiteMark();
  const { c, ctx } = canvas(512, 512);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = band;
  ctx.fillRect(0, 300, 512, 120);
  drawContained(ctx, mark, 256, 360, 90, 100);
  return toTexture(c, renderer);
}
