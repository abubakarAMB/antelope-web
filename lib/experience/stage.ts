import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { BOX_W, CourierBox, makeItemLabels } from "./box";
import { City } from "./city";
import { BRAND, makeBoxTextures, makeScreenTexture } from "./textures";

/** Values the scroll layer writes and the stage reads each frame. */
export type SharedState = {
  /** 0..1 progress of the problem → "It doesn't have to be." turn. */
  turn: number;
  /** 0..1 progress through the pinned "How it works" section. */
  how: number;
  /** 0..1 how far the hero has scrolled away. */
  hero: number;
  reduced: boolean;
};

type Pose = { x: number; y: number; size: number; scale: number; open: number; items: number; spin: number; sealed: number };

const FOV = 30;
const CAM_Z = 14;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export class Stage {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  private box!: CourierBox;
  private phone!: THREE.Group;
  private city!: City;
  private readonly clock = new THREE.Clock();
  private raf = 0;
  private w = 1;
  private h = 1;
  private readonly pointer = new THREE.Vector2();
  private readonly pointerSmooth = new THREE.Vector2();
  private readonly pose: Pose = { x: 0, y: 0, size: 0, scale: 0, open: 0, items: 0, spin: 0, sealed: 0 };
  private posePrimed = false;
  private readonly howPin: HTMLElement | null;
  private readonly labels: { store: HTMLElement | null; home: HTMLElement | null };
  private readonly heroPhone: HTMLElement | null;
  private visible = true;
  private disposed = false;
  private readonly cleanups: (() => void)[] = [];
  private ready = false;
  private sized = false;
  private headEl: HTMLElement | null = null;
  private etaEl: HTMLElement | null = null;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly state: SharedState) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Neutral keeps brand orange and navy on-hue.
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.howPin = document.querySelector<HTMLElement>(".how .pin");
    this.heroPhone = document.querySelector<HTMLElement>('[data-anchor="phone"]');
    this.labels = { store: document.querySelector(".store-l"), home: document.querySelector(".home-l") };
    this.headEl = document.querySelector(".how-head");
    this.etaEl = document.querySelector(".eta");
  }

  async init() {
    const r = this.renderer;
    const pmrem = new THREE.PMREMGenerator(r);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = env;
    pmrem.dispose();
    this.cleanups.push(() => env.dispose());

    const key = new THREE.DirectionalLight("#ffffff", 1.6);
    key.position.set(-4, 6, 8);
    const rim = new THREE.DirectionalLight(BRAND.navyLight, 1.2);
    rim.position.set(6, 2, -4);
    this.scene.add(key, rim, new THREE.AmbientLight("#ffffff", 0.35));

    const [tex, labels, screen] = await Promise.all([
      makeBoxTextures(r),
      makeItemLabels(r),
      makeScreenTexture(r, "/screens/s09.png"),
    ]);
    if (this.disposed) return;

    this.box = new CourierBox(tex, labels);
    this.scene.add(this.box.group);
    this.phone = this.buildPhone(screen);
    this.scene.add(this.phone);
    this.city = new City(r, tex);
    this.cleanups.push(() => {
      Object.values(tex).forEach((t) => t.dispose());
      Object.values(labels).forEach((t) => t.dispose());
      screen.dispose();
      this.box.dispose();
      this.city.dispose();
    });

    this.resize();
    const onResize = () => this.resize();
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      this.pointer.set((e.clientX / this.w) * 2 - 1, (e.clientY / this.h) * 2 - 1);
    };
    const onVis = () => {
      this.visible = document.visibilityState === "visible";
      if (this.visible) this.loop();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    this.cleanups.push(() => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVis);
    });

    // Compile shaders before the first visible frame so the reveal doesn't hitch.
    r.compile(this.scene, this.camera);
    r.compile(this.city.scene, this.city.camera);
    this.ready = true;
    this.canvas.classList.add("ready");
    this.loop();
  }

  private buildPhone(screen: THREE.Texture) {
    const g = new THREE.Group();
    const W = 0.94;
    const H = 2.0;
    const frameMat = new THREE.MeshPhysicalMaterial({ color: "#0A0F3A", metalness: 0.6, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15 });
    const bodyG = new RoundedBoxGeometry(W, H, 0.09, 6, 0.12);
    const body = new THREE.Mesh(bodyG, frameMat);
    const screenG = new THREE.PlaneGeometry(W - 0.07, (W - 0.07) * (1266 / 585));
    const screenMat = new THREE.MeshBasicMaterial({ map: screen, transparent: true, toneMapped: false });
    const scr = new THREE.Mesh(screenG, screenMat);
    scr.position.z = 0.0465;
    // A faint glass sheen that slides across as the phone turns.
    const sheenMat = new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0, clearcoat: 1 });
    const sheen = new THREE.Mesh(screenG, sheenMat);
    sheen.position.z = 0.047;
    g.add(body, scr, sheen);
    this.cleanups.push(() => [frameMat, bodyG, screenG, screenMat, sheenMat].forEach((d) => d.dispose()));
    return g;
  }

  private resize() {
    // The canvas is sized by CSS to the large viewport (100lvh), so it stays put
    // while a phone's URL bar slides in and out. Only re-allocate on a real change.
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    if (w === this.w && Math.abs(h - this.h) < 2 && this.sized) return;
    this.sized = true;
    this.w = w;
    this.h = h;
    const dpr = Math.min(window.devicePixelRatio, this.w < 900 ? 1.5 : 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    this.camera.position.set(0, 0, CAM_Z);
    this.camera.updateProjectionMatrix();
  }

  /** World units per CSS pixel at z = 0. */
  private get k() {
    return (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAM_Z) / this.h;
  }
  private toWorld(x: number, y: number) {
    const k = this.k;
    return new THREE.Vector3((x - this.w / 2) * k, -(y - this.h / 2) * k, 0);
  }

  /** Blend the box pose between the two anchors that straddle the viewport centre. */
  private targetPose(): Pose | null {
    const anchors = Array.from(document.querySelectorAll<HTMLElement>('[data-anchor="box"]'));
    if (!anchors.length) return null;
    const c = this.h * 0.5;
    const read = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const d = el.dataset;
      let scale = Number(d.scale ?? 1);
      let open = Number(d.open ?? 0);
      let items = Number(d.items ?? 0);
      if (el.id === "a-turn") {
        scale = smoothstep(0, 0.55, this.state.turn);
        open = 0;
        items = 0;
      }
      return {
        cy: r.top + r.height / 2,
        pose: {
          x: r.left + r.width / 2,
          y: r.top + r.height / 2,
          size: Math.min(r.width, r.height * 1.35),
          scale,
          open,
          items,
          spin: Number(d.spin ?? 0),
          sealed: d.sealed ? 1 : 0,
        } satisfies Pose,
      };
    };
    const all = anchors.map(read);
    let i = all.findIndex((a) => a.cy > c);
    if (i === -1) return all[all.length - 1].pose;
    if (i === 0) return all[0].pose;
    const a = all[i - 1];
    const b = all[i];
    // Hold at each anchor, then travel: the box parks while you read.
    const t = smoothstep(0.18, 0.82, (c - a.cy) / (b.cy - a.cy));
    const out = {} as Pose;
    (Object.keys(a.pose) as (keyof Pose)[]).forEach((key) => {
      out[key] = THREE.MathUtils.lerp(a.pose[key], b.pose[key], t);
    });
    // Going to or from a hidden anchor, the box grows or shrinks where it is
    // visible instead of travelling across the copy in between.
    const anchorAt = a.pose.scale < 0.01 ? b.pose : b.pose.scale < 0.01 ? a.pose : null;
    if (anchorAt) {
      out.x = anchorAt.x;
      out.y = anchorAt.y;
      out.size = anchorAt.size;
    }
    // Shrink through the middle of long trips so it never sits on copy. Narrow
    // screens and reduced motion have no free margin, so the box vanishes in transit.
    const vanish = this.state.reduced || this.w < 900 ? 1 : 0.35;
    out.scale *= 1 - Math.pow(Math.sin(t * Math.PI), 0.6) * vanish;
    return out;
  }

  private loop = () => {
    if (this.disposed || !this.visible || !this.ready) return;
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    const time = this.state.reduced ? 0 : this.clock.elapsedTime;
    this.frame(time, dt);
  };

  private frame(time: number, dt: number) {
    const r = this.renderer;
    const ease = 1 - Math.exp(-dt * 5);
    this.pointerSmooth.lerp(this.pointer, ease);
    const px = this.state.reduced ? 0 : this.pointerSmooth.x;
    const py = this.state.reduced ? 0 : this.pointerSmooth.y;

    // ---- box ----
    const target = this.targetPose();
    let drawMain = false;
    if (target) {
      const k = this.posePrimed && !this.state.reduced ? 1 - Math.exp(-dt * 9) : 1;
      (Object.keys(target) as (keyof Pose)[]).forEach((key) => {
        this.pose[key] = THREE.MathUtils.lerp(this.pose[key], target[key], key === "x" || key === "y" || key === "size" ? Math.max(k, 0.5) : k);
      });
      this.posePrimed = true;
      const p = this.pose;
      const world = this.toWorld(p.x, p.y);
      const s = ((p.size * this.k) / (BOX_W * 2.1)) * p.scale;
      const g = this.box.group;
      g.visible = s > 0.002 && p.y > -this.h * 0.5 && p.y < this.h * 1.5;
      if (g.visible) {
        drawMain = true;
        g.position.copy(world);
        g.position.y += Math.sin(time * 1.2) * 0.05 * s;
        g.scale.setScalar(s);
        g.rotation.set(0.38 + py * 0.12, -0.55 + Math.sin(time * 0.5) * p.spin + px * 0.35, Math.sin(time * 0.7) * 0.03);
        this.box.update(time, p.open, p.items, p.sealed);
      }
    }

    // ---- hero phone ----
    this.phone.visible = false;
    if (this.heroPhone) {
      const rc = this.heroPhone.getBoundingClientRect();
      const on = rc.bottom > 0 && rc.top < this.h;
      this.phone.visible = on;
      if (on) {
        drawMain = true;
        const pos = this.toWorld(rc.left + rc.width / 2, rc.top + rc.height / 2);
        const s = (Math.min(rc.height, rc.width * 2.1) * this.k) / 2.05;
        const lift = this.state.hero;
        this.phone.position.set(pos.x, pos.y + Math.sin(time * 0.9) * 0.06, -1.2 - lift * 2);
        this.phone.scale.setScalar(s * (1 - lift * 0.15));
        this.phone.rotation.set(0.06 + py * 0.1 - lift * 0.5, -0.32 + px * 0.28 + lift * 0.4, 0.05 + Math.sin(time * 0.6) * 0.02);
      }
    }

    r.setScissorTest(false);
    r.setViewport(0, 0, this.w, this.h);
    // The city scene's background colour leaks into the clear state; reset it every frame.
    r.setClearColor(0x000000, 0);
    r.clear();
    if (drawMain) r.render(this.scene, this.camera);

    // ---- city, scissored to the pinned "How it works" frame ----
    if (this.howPin) {
      const rc = this.howPin.getBoundingClientRect();
      const top = Math.max(0, rc.top);
      const bottom = Math.min(this.h, rc.bottom);
      if (bottom - top > 1) {
        const ww = rc.width;
        const hh = rc.height;
        this.city.setSize(ww, hh);
        this.city.update(this.state.how, time, dt, this.state.reduced);
        const y = this.h - rc.bottom; // GL origin is bottom-left
        r.setScissorTest(true);
        r.setScissor(rc.left, Math.max(0, y), ww, bottom - top);
        r.setViewport(rc.left, y, ww, hh);
        r.render(this.city.scene, this.city.camera);
        r.setScissorTest(false);
        this.placeLabels(rc);
      }
    }
  }

  private placeLabels(rc: DOMRect) {
    const put = (el: HTMLElement | null, world: THREE.Vector3, alpha: number) => {
      if (!el) return;
      const v = world.project(this.city.camera);
      // Labels live inside the sticky frame, so coordinates are frame-relative.
      const half = el.offsetWidth / 2 + 12;
      const x = Math.min(rc.width - half, Math.max(half, ((v.x + 1) / 2) * rc.width));
      const y = ((1 - v.y) / 2) * rc.height;
      // Hide a label that would sit on the heading, the minutes counter or the steps.
      const top = this.headEl ? this.headEl.getBoundingClientRect().bottom - rc.top + el.offsetHeight + 16 : 0;
      const bottom = this.etaEl ? this.etaEl.getBoundingClientRect().top - rc.top - 8 : rc.height;
      const inBand = y > top && y < bottom;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -130%)`;
      el.style.opacity = String(v.z < 1 && inBand ? alpha : 0);
    };
    const p = this.state.how;
    put(this.labels.store, this.city.storePoint, smoothstep(0.08, 0.16, p) * (1 - smoothstep(0.5, 0.58, p)));
    put(this.labels.home, this.city.homePoint, smoothstep(0.3, 0.4, p));
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.cleanups.forEach((c) => c());
    this.renderer.dispose();
  }
}
