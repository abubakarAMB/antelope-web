import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { BRAND, makeGlowTexture, type BoxTextures } from "./textures";

/**
 * A stylised night map of a Kano neighbourhood for "How it works".
 * Scroll progress (0..1) drives: stores light up (Browse), the camera picks
 * one (Order), the route draws while the rider runs it (Track), and the
 * order lands at the door (Receive).
 */

const PITCH = 3; // block centre to block centre
const N = 13; // blocks per side
const ROAD = 0.95;

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Route on road centrelines (roads sit halfway between block centres).
const ROUTE: [number, number][] = [
  [-7.5, -4.5],
  [-1.5, -4.5],
  [-1.5, 1.5],
  [4.5, 1.5],
  [4.5, 7.5],
];
const STORE = new THREE.Vector3(-8.6, 0, -5.4);
const HOME = new THREE.Vector3(5.5, 0, 8.4);
const OTHER_STORES: [number, number][] = [
  [2.6, -9.6], [-11.4, 3.4], [9.4, -3.6], [-4.4, 9.4], [11.6, 9.6], [-2.6, -11.6],
];

export const PHASES = { browse: 0.2, order: 0.38, trackEnd: 0.86 } as const;

export class City {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  private readonly path: THREE.CurvePath<THREE.Vector3>;
  private readonly routeDone: THREE.Mesh;
  private readonly rider = new THREE.Group();
  private readonly riderBox: THREE.Mesh;
  private readonly stores: THREE.Group[] = [];
  private readonly home = new THREE.Group();
  private readonly homeRing: THREE.Mesh;
  private readonly storeRing: THREE.Mesh;
  private readonly camPos = new THREE.Vector3(0, 30, 26);
  private readonly camLook = new THREE.Vector3();
  private readonly disposables: { dispose(): void }[] = [];
  private primed = false;

  constructor(renderer: THREE.WebGLRenderer, box: BoxTextures) {
    const s = this.scene;
    s.background = new THREE.Color(BRAND.navyDark);
    s.fog = new THREE.Fog(BRAND.navyDark, 26, 70);

    s.add(new THREE.HemisphereLight("#8f9bff", "#0b1040", 1.4));
    const key = new THREE.DirectionalLight("#ffffff", 1.5);
    key.position.set(-8, 20, 10);
    s.add(key);
    const warm = new THREE.PointLight(BRAND.orange, 30, 18, 1.6);
    warm.position.set(0, 3, 0);
    this.rider.add(warm);

    // Ground and roads.
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), this.track(new THREE.MeshStandardMaterial({ color: "#0f1652", roughness: 1 })));
    ground.rotation.x = -Math.PI / 2;
    s.add(ground);
    this.disposables.push(ground.geometry);

    // Blocks: kerbs, buildings, a few parks. Deterministic so every visit is the same city.
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const kerbMat = this.track(new THREE.MeshStandardMaterial({ color: "#18217a", roughness: 0.9 }));
    const parkMat = this.track(new THREE.MeshStandardMaterial({ color: "#1d5a5a", roughness: 1 }));
    const bldMat = this.track(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75, metalness: 0.05 }));
    const kerbG = this.trackG(new THREE.BoxGeometry(PITCH - ROAD, 0.12, PITCH - ROAD));
    const bldG = this.trackG(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));

    const lots: { x: number; z: number; w: number; d: number; h: number; c: THREE.Color }[] = [];
    const tones = ["#1B2788", "#212e96", "#26339e", "#1a2580", "#2b37a6"].map((c) => new THREE.Color(c));
    const accent = new THREE.Color(BRAND.navyLight);
    const half = ((N - 1) / 2) * PITCH;
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const cx = i * PITCH - half;
        const cz = j * PITCH - half;
        const park = rnd() < 0.1 && Math.hypot(cx, cz) > 4;
        const kerb = new THREE.Mesh(kerbG, park ? parkMat : kerbMat);
        kerb.position.set(cx, 0.06, cz);
        s.add(kerb);
        if (park) continue;
        const size = (PITCH - ROAD - 0.3) / 2;
        for (let a = 0; a < 2; a++) {
          for (let b = 0; b < 2; b++) {
            if (rnd() < 0.12) continue;
            const dist = Math.hypot(cx, cz);
            const tall = dist < 9 ? 1 : 0.7;
            lots.push({
              x: cx + (a - 0.5) * (size + 0.1),
              z: cz + (b - 0.5) * (size + 0.1),
              w: size * (0.7 + rnd() * 0.28),
              d: size * (0.7 + rnd() * 0.28),
              h: (0.35 + Math.pow(rnd(), 2.2) * 2.6) * tall,
              c: rnd() < 0.06 ? accent : tones[Math.floor(rnd() * tones.length)],
            });
          }
        }
      }
    }
    const blds = new THREE.InstancedMesh(bldG, bldMat, lots.length);
    const m = new THREE.Matrix4();
    lots.forEach((l, i) => {
      m.compose(new THREE.Vector3(l.x, 0.12, l.z), new THREE.Quaternion(), new THREE.Vector3(l.w, l.h, l.d));
      blds.setMatrixAt(i, m);
      blds.setColorAt(i, l.c);
    });
    s.add(blds);
    this.disposables.push(blds);

    // Lane dashes along every road, faint.
    const dashG = this.trackG(new THREE.PlaneGeometry(0.5, 0.05));
    const dashMat = this.track(new THREE.MeshBasicMaterial({ color: "#3a46b0", transparent: true, opacity: 0.55 }));
    const dashes: THREE.Matrix4[] = [];
    for (let k = 0; k < N - 1; k++) {
      const r = k * PITCH - half + PITCH / 2;
      for (let t = -half; t <= half; t += 1.0) {
        dashes.push(new THREE.Matrix4().compose(new THREE.Vector3(t, 0.02, r), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), new THREE.Vector3(1, 1, 1)));
        dashes.push(new THREE.Matrix4().compose(new THREE.Vector3(r, 0.02, t), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, Math.PI / 2)), new THREE.Vector3(1, 1, 1)));
      }
    }
    const dashMesh = new THREE.InstancedMesh(dashG, dashMat, dashes.length);
    dashes.forEach((d, i) => dashMesh.setMatrixAt(i, d));
    s.add(dashMesh);
    this.disposables.push(dashMesh);

    // Route: straight runs joined by rounded corners, so the rider turns smoothly.
    this.path = new THREE.CurvePath<THREE.Vector3>();
    const pts = ROUTE.map(([x, z]) => new THREE.Vector3(x, 0.16, z));
    const R = 0.9;
    let from = pts[0].clone();
    for (let i = 1; i < pts.length; i++) {
      const corner = pts[i];
      if (i === pts.length - 1) {
        this.path.add(new THREE.LineCurve3(from, corner));
        break;
      }
      const inDir = corner.clone().sub(pts[i - 1]).normalize();
      const outDir = pts[i + 1].clone().sub(corner).normalize();
      const a = corner.clone().addScaledVector(inDir, -R);
      const b = corner.clone().addScaledVector(outDir, R);
      this.path.add(new THREE.LineCurve3(from, a));
      this.path.add(new THREE.QuadraticBezierCurve3(a, corner, b));
      from = b;
    }
    const segs = 600;
    const tubeTotal = new THREE.Mesh(
      this.trackG(new THREE.TubeGeometry(this.path as unknown as THREE.Curve<THREE.Vector3>, segs, 0.08, 8)),
      this.track(new THREE.MeshBasicMaterial({ color: BRAND.navyLight, transparent: true, opacity: 0.35 })),
    );
    this.routeDone = new THREE.Mesh(
      this.trackG(new THREE.TubeGeometry(this.path as unknown as THREE.Curve<THREE.Vector3>, segs, 0.13, 10)),
      this.track(new THREE.MeshStandardMaterial({ color: BRAND.orange, emissive: BRAND.orangeDark, emissiveIntensity: 0.9, roughness: 0.4 })),
    );
    this.routeDone.geometry.setDrawRange(0, 0);
    tubeTotal.visible = false;
    tubeTotal.name = "route-ghost";
    s.add(tubeTotal, this.routeDone);

    // Glow + ring helpers.
    const glowTex = makeGlowTexture(renderer, "rgba(255,153,63,0.9)");
    const whiteGlow = makeGlowTexture(renderer, "rgba(255,255,255,0.85)");
    this.disposables.push(glowTex, whiteGlow);
    const ring = (color: string) => {
      const r = new THREE.Mesh(
        this.trackG(new THREE.RingGeometry(0.55, 0.68, 48)),
        this.track(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })),
      );
      r.rotation.x = -Math.PI / 2;
      r.position.y = 0.14;
      return r;
    };
    const glow = (tex: THREE.Texture, size: number) => {
      const g = new THREE.Mesh(
        this.trackG(new THREE.PlaneGeometry(size, size)),
        this.track(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })),
      );
      g.rotation.x = -Math.PI / 2;
      g.position.y = 0.15;
      return g;
    };

    // Stores: orange pins. Index 0 is the one we order from.
    const pinMat = this.track(new THREE.MeshStandardMaterial({ color: BRAND.orange, emissive: BRAND.orangeDark, emissiveIntensity: 0.35, roughness: 0.35 }));
    const pinHead = this.trackG(new THREE.SphereGeometry(0.42, 32, 24));
    const pinStem = this.trackG(new THREE.ConeGeometry(0.22, 0.7, 24).rotateX(Math.PI).translate(0, 0.35, 0));
    const makePin = (mat: THREE.Material) => {
      const g = new THREE.Group();
      const stem = new THREE.Mesh(pinStem, mat);
      const head = new THREE.Mesh(pinHead, mat);
      head.position.y = 1.0;
      g.add(stem, head);
      return g;
    };
    const storePositions = [STORE, ...OTHER_STORES.map(([x, z]) => new THREE.Vector3(x, 0, z))];
    storePositions.forEach((p) => {
      const g = new THREE.Group();
      g.position.copy(p);
      const pin = makePin(pinMat);
      pin.position.y = 0.12;
      g.add(glow(glowTex, 2.6), pin);
      g.scale.setScalar(0.0001);
      s.add(g);
      this.stores.push(g);
    });
    this.storeRing = ring(BRAND.orange);
    this.stores[0].add(this.storeRing);

    // Home: a white pin with a ring that pulses on arrival.
    const homeMat = this.track(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3 }));
    const homePin = makePin(homeMat);
    homePin.position.y = 0.12;
    this.homeRing = ring("#ffffff");
    this.home.add(glow(whiteGlow, 2.4), homePin, this.homeRing);
    this.home.position.copy(HOME);
    s.add(this.home);

    // Rider: a scooter body carrying the Antelope box.
    const scooterMat = this.track(new THREE.MeshStandardMaterial({ color: BRAND.navy, roughness: 0.4, metalness: 0.3 }));
    const scooter = new THREE.Mesh(this.trackG(new RoundedBoxGeometry(0.42, 0.28, 0.95, 3, 0.1)), scooterMat);
    scooter.position.y = 0.32;
    const wheelG = this.trackG(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 24).rotateZ(Math.PI / 2));
    const wheelMat = this.track(new THREE.MeshStandardMaterial({ color: "#05071f", roughness: 0.8 }));
    [-0.34, 0.34].forEach((z) => {
      const w = new THREE.Mesh(wheelG, wheelMat);
      w.position.set(0, 0.17, z);
      this.rider.add(w);
    });
    const plain = this.track(new THREE.MeshStandardMaterial({ map: box.plain, roughness: 0.7 }));
    const side = this.track(new THREE.MeshStandardMaterial({ map: box.side, roughness: 0.7 }));
    this.riderBox = new THREE.Mesh(this.trackG(new THREE.BoxGeometry(0.62, 0.5, 0.55)), [side, side, plain, plain, side, side]);
    this.riderBox.position.set(0, 0.74, -0.18);
    this.rider.add(scooter, this.riderBox, glow(glowTex, 3.2));
    this.rider.scale.setScalar(1.25);
    this.rider.position.copy(this.path.getPointAt(0));
    s.add(this.rider);
  }

  private track<M extends THREE.Material>(m: M): M {
    this.disposables.push(m);
    return m;
  }
  private trackG<G extends THREE.BufferGeometry>(g: G): G {
    this.disposables.push(g);
    return g;
  }

  private size = { w: 0, h: 0 };

  setSize(w: number, h: number) {
    if (w === this.size.w && h === this.size.h) return;
    this.size = { w, h };
    this.camera.aspect = w / h;
    const portrait = w / h < 0.8;
    // Portrait screens need a wider vertical view to keep the route in frame,
    // and the subject sits lower so the heading has clear sky above it.
    this.camera.fov = portrait ? 56 : 38;
    if (portrait) this.camera.setViewOffset(w, h, 0, -h * 0.09, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }

  /** World position of the store / home pins, for HTML labels. */
  get storePoint() {
    return STORE.clone().setY(1.9);
  }
  get homePoint() {
    return HOME.clone().setY(1.9);
  }

  update(p: number, time: number, dt: number, immediate = false) {
    const browse = smooth(0.0, PHASES.browse, p);
    const order = smooth(PHASES.browse, PHASES.order, p);
    const track = smooth(PHASES.order + 0.01, PHASES.trackEnd, p);
    const arrive = smooth(PHASES.trackEnd - 0.02, 0.97, p);

    // Stores pop in one by one; the others step back once we've chosen.
    this.stores.forEach((g, i) => {
      const inT = smooth(0.02 + i * 0.022, 0.1 + i * 0.022, p);
      const keep = i === 0 ? 1 : 1 - order * 0.75;
      const bob = Math.sin(time * 2 + i) * 0.05;
      g.scale.setScalar(Math.max(0.0001, easeOutBack(inT) * keep * (i === 0 ? 1 + order * 0.25 : 1)));
      g.position.y = bob * inT;
    });
    const pulse = (time * 0.8) % 1;
    this.storeRing.scale.setScalar(1 + pulse * 1.6);
    (this.storeRing.material as THREE.MeshBasicMaterial).opacity = (1 - pulse) * 0.9 * browse * (1 - track);

    // Route and rider.
    const u = track;
    const segs = Math.floor(u * 600);
    this.routeDone.geometry.setDrawRange(0, segs * 10 * 6);
    const ghost = this.scene.getObjectByName("route-ghost");
    if (ghost) ghost.visible = order > 0.5;
    const at = this.path.getPointAt(Math.min(0.999, Math.max(0.001, u)));
    const tangent = this.path.getTangentAt(Math.min(0.999, Math.max(0.001, u)));
    const ride = smooth(0.0, 1, order); // rider rolls out of the store during Order
    const start = STORE.clone().lerp(this.path.getPointAt(0), ride);
    const riderPos = u > 0 ? at : start;
    this.rider.position.copy(riderPos);
    this.rider.position.y = 0;
    this.rider.rotation.y = Math.atan2(tangent.x, tangent.z);
    this.rider.scale.setScalar(Math.max(0.0001, 1.25 * easeOutBack(order)));
    this.riderBox.position.y = 0.74 + Math.abs(Math.sin(time * 9)) * 0.02 * (u > 0 && u < 1 ? 1 : 0);
    if (arrive > 0) this.rider.position.lerp(HOME.clone().add(new THREE.Vector3(-0.9, 0, -0.9)), arrive * 0.6);

    // Home ring bursts on arrival.
    const hp = (time * 0.9) % 1;
    this.homeRing.scale.setScalar(1 + hp * (1.2 + arrive * 2));
    (this.homeRing.material as THREE.MeshBasicMaterial).opacity = (1 - hp) * (0.25 + arrive * 0.75);
    this.home.scale.setScalar(1 + arrive * 0.25 + Math.sin(time * 3) * 0.03 * arrive);

    // Camera: overview → store → chase → settle at the door.
    const overview = new THREE.Vector3(Math.sin(time * 0.05) * 3, 30, 24);
    const overLook = new THREE.Vector3(0, 0, 1);
    const storeCam = STORE.clone().add(new THREE.Vector3(6, 9, 10));
    const chase = riderPos.clone().add(new THREE.Vector3(6.5, 11, 10.5));
    const homeCam = HOME.clone().add(new THREE.Vector3(Math.sin(time * 0.15) * 2 + 5, 7.5, 9));

    const pos = overview.clone().lerp(storeCam, order).lerp(chase, smooth(0, 0.12, track)).lerp(homeCam, arrive);
    const look = overLook.clone().lerp(STORE, order).lerp(riderPos, smooth(0, 0.12, track)).lerp(HOME, arrive);

    const k = immediate || !this.primed ? 1 : 1 - Math.exp(-dt * 6);
    this.camPos.lerp(pos, k);
    this.camLook.lerp(look, k);
    this.primed = true;
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  dispose() {
    this.disposables.forEach((d) => d.dispose());
  }
}

function easeOutBack(t: number) {
  t = Math.min(1, Math.max(0, t));
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

