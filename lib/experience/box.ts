import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { BRAND, makeLabelTexture, type BoxTextures } from "./textures";

// Box proportions (world units before slot scaling).
export const BOX_W = 1.3;
const BOX_H = 0.95;
const BOX_D = 1.0;
const T = 0.035;

const lerp = THREE.MathUtils.lerp;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

type Item = {
  mesh: THREE.Object3D;
  /** Orbit slot: angle, radius, height. */
  orbit: [number, number, number];
  /** Arc slot above the open box. */
  arc: THREE.Vector3;
  spin: THREE.Vector3;
};

/**
 * The Antelope courier box: open-top carton, four hinged flaps, tape for
 * the sealed state, and six goods (one per category) that can sit inside,
 * orbit, or rise out in an arc.
 */
export class CourierBox {
  readonly group = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly flaps: { pivot: THREE.Group; closed: number; open: number }[] = [];
  private readonly tape: THREE.Mesh;
  private readonly items: Item[] = [];
  private readonly itemsGroup = new THREE.Group();
  private readonly disposables: { dispose(): void }[] = [];

  constructor(tex: BoxTextures, labels: { rice: THREE.Texture; carton: THREE.Texture }) {
    const mat = (map: THREE.Texture, rough = 0.78) => {
      const m = new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: 0 });
      this.disposables.push(m);
      return m;
    };
    const edge = mat(tex.plain);
    const inner = mat(tex.inner, 0.9);
    const outer = { front: mat(tex.front), side: mat(tex.side), plain: edge };

    // Walls: BoxGeometry face order is +x, -x, +y, -y, +z (outer), -z (inner).
    const wall = (w: number, face: THREE.Material, rotY: number, x: number, z: number) => {
      const g = new THREE.BoxGeometry(w, BOX_H, T);
      this.disposables.push(g);
      const m = new THREE.Mesh(g, [edge, edge, edge, edge, face, inner]);
      m.position.set(x, 0, z);
      m.rotation.y = rotY;
      this.body.add(m);
    };
    wall(BOX_W, outer.front, 0, 0, BOX_D / 2);
    wall(BOX_W, outer.front, Math.PI, 0, -BOX_D / 2);
    wall(BOX_D, outer.side, Math.PI / 2, BOX_W / 2, 0);
    wall(BOX_D, outer.side, -Math.PI / 2, -BOX_W / 2, 0);
    const bottomG = new THREE.BoxGeometry(BOX_W, T, BOX_D);
    this.disposables.push(bottomG);
    const bottom = new THREE.Mesh(bottomG, inner);
    bottom.position.y = -BOX_H / 2 + T / 2;
    this.body.add(bottom);

    // Flaps hinge on each top edge. Local frame: closed lies flat pointing inward (-z),
    // opening rotates about x so the free edge swings up and out.
    const flap = (w: number, len: number, rotY: number, x: number, z: number, lift: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, BOX_H / 2 + lift, z);
      pivot.rotation.y = rotY;
      const g = new THREE.BoxGeometry(w - 0.01, T * 0.8, len);
      g.translate(0, 0, -len / 2);
      this.disposables.push(g);
      // +y face is the outside when closed.
      const m = new THREE.Mesh(g, [edge, edge, outer.plain, inner, edge, edge]);
      pivot.add(m);
      this.body.add(pivot);
      return pivot;
    };
    const lid = BOX_D / 2;
    this.flaps.push({ pivot: flap(BOX_D, BOX_W / 2, Math.PI / 2, BOX_W / 2, 0, 0), closed: 0, open: Math.PI / 2 + 0.75 });
    this.flaps.push({ pivot: flap(BOX_D, BOX_W / 2, -Math.PI / 2, -BOX_W / 2, 0, 0), closed: 0, open: Math.PI / 2 + 0.75 });
    this.flaps.push({ pivot: flap(BOX_W, lid, 0, 0, BOX_D / 2, T), closed: 0, open: Math.PI / 2 + 0.55 });
    this.flaps.push({ pivot: flap(BOX_W, lid, Math.PI, 0, -BOX_D / 2, T), closed: 0, open: Math.PI / 2 + 0.55 });

    // Tape across the seam of the closed front/back flaps, and down the front.
    const tapeMat = new THREE.MeshStandardMaterial({ map: tex.tape, roughness: 0.35, metalness: 0.05 });
    const tapeG = new THREE.BoxGeometry(0.22, 0.006, BOX_W + 0.02);
    this.disposables.push(tapeMat, tapeG);
    this.tape = new THREE.Mesh(tapeG, tapeMat);
    this.tape.position.y = BOX_H / 2 + T * 2.2;
    this.tape.rotation.y = Math.PI / 2;
    this.tape.scale.set(1, 1, 0);
    this.body.add(this.tape);

    this.group.add(this.body);
    this.body.add(this.itemsGroup);
    this.buildItems(labels);
  }

  private buildItems(labels: { rice: THREE.Texture; carton: THREE.Texture }) {
    const physical = (color: string, extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => {
      const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25, ...extra });
      this.disposables.push(m);
      return m;
    };
    const add = (mesh: THREE.Object3D, orbit: [number, number, number], arc: [number, number, number]) => {
      this.itemsGroup.add(mesh);
      this.items.push({
        mesh,
        orbit,
        arc: new THREE.Vector3(...arc),
        spin: new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.6 + 0.2, Math.random() - 0.5),
      });
    };

    // Groceries: a rice sack with a navy band.
    const sackG = new RoundedBoxGeometry(0.42, 0.56, 0.22, 4, 0.08);
    const sack = new THREE.Mesh(sackG, physical("#ffffff", { map: labels.rice, clearcoat: 0.1, roughness: 0.7 }));
    add(sack, [0.1, 1.35, 0.55], [-0.82, 1.15, 0.05]);

    // Pharmacy: a white tub with a purple lid.
    const tub = new THREE.Group();
    const tubBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 32), physical("#ffffff"));
    const tubLid = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 32), physical(BRAND.purple));
    tubLid.position.y = 0.19;
    tub.add(tubBody, tubLid);
    add(tub, [1.15, 1.25, 1.05], [-0.48, 1.62, 0.1]);

    // Restaurants: a takeaway bowl with orange lid.
    const bowl = new THREE.Group();
    const bowlBody = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 0.18, 40), physical(BRAND.navy2));
    const bowlLid = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 40), physical(BRAND.orange));
    bowlLid.position.y = 0.11;
    bowl.add(bowlBody, bowlLid);
    add(bowl, [2.2, 1.4, 0.25], [0.0, 1.78, 0.0]);

    // Household: a spray bottle, navy-light body.
    const spray = new THREE.Group();
    const sprayProfile = [
      [0, -0.3], [0.14, -0.3], [0.15, -0.26], [0.15, 0.1], [0.08, 0.2], [0.06, 0.3], [0, 0.3],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const sprayBody = new THREE.Mesh(new THREE.LatheGeometry(sprayProfile, 36), physical(BRAND.navyLight));
    const head = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.1, 0.09, 2, 0.03), physical(BRAND.navy));
    head.position.set(0.04, 0.35, 0);
    spray.add(sprayBody, head);
    add(spray, [3.25, 1.3, 1.0], [0.48, 1.62, 0.1]);

    // Baby products: a carton with orange-light label.
    const cartonG = new RoundedBoxGeometry(0.3, 0.48, 0.3, 3, 0.04);
    const carton = new THREE.Mesh(cartonG, physical("#ffffff", { map: labels.carton, clearcoat: 0.2, roughness: 0.6 }));
    add(carton, [4.3, 1.35, 0.45], [0.84, 1.15, 0.05]);

    // Fresh food: an apple-green fruit with a leaf.
    const fruit = new THREE.Group();
    const apple = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 24), physical(BRAND.green, { roughness: 0.25 }));
    apple.scale.set(1, 0.92, 1);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 8), physical("#58b37f"));
    leaf.scale.set(1.4, 0.35, 0.7);
    leaf.position.set(0.06, 0.18, 0);
    fruit.add(apple, leaf);
    add(fruit, [5.3, 1.3, 1.1], [0.0, 1.05, 0.38]);

    this.itemsGroup.traverse((o) => {
      if (o instanceof THREE.Mesh) this.disposables.push(o.geometry);
    });
  }

  /**
   * @param open flap opening 0..1
   * @param items 0 inside, 1 orbit, 2 arc
   * @param sealed tape 0..1
   */
  update(time: number, open: number, items: number, sealed: number) {
    const o = clamp01(open);
    // Side flaps lead, front/back follow, so the opening reads as a sequence.
    this.flaps.forEach((f, i) => {
      const k = i < 2 ? clamp01(o * 1.25) : clamp01(o * 1.25 - 0.25);
      const e = 1 - Math.pow(1 - k, 3);
      f.pivot.rotation.x = lerp(f.closed, f.open, e);
    });
    const s = clamp01(sealed) * clamp01(1 - o * 6);
    this.tape.scale.z = s;
    this.tape.visible = s > 0.01;

    const v = Math.max(0, Math.min(2, items));
    const vis = clamp01(v);
    this.itemsGroup.visible = vis > 0.01;
    this.items.forEach((it, i) => {
      const [a0, r, h] = it.orbit;
      const a = a0 + time * 0.35;
      const orbit = new THREE.Vector3(Math.cos(a) * r, h - 0.6 + Math.sin(time * 1.3 + i) * 0.06, Math.sin(a) * r * 0.75);
      const inside = new THREE.Vector3((i % 3 - 1) * 0.3, -0.15, (i < 3 ? -1 : 1) * 0.18);
      const arc = it.arc.clone();
      arc.y += Math.sin(time * 1.6 + i * 0.9) * 0.05;
      const p = v <= 1 ? inside.lerp(orbit, easeInOut(v)) : orbit.lerp(arc, easeInOut(v - 1));
      it.mesh.position.copy(p);
      const sc = easeOutBack(vis) * (v > 1 ? lerp(1, 1.1, v - 1) : 1);
      it.mesh.scale.setScalar(Math.max(0.0001, sc));
      it.mesh.rotation.set(it.spin.x * time, it.spin.y * time + i, it.spin.z * time * 0.5);
    });
  }

  dispose() {
    this.disposables.forEach((d) => d.dispose());
  }
}

export async function makeItemLabels(renderer: THREE.WebGLRenderer) {
  const [rice, carton] = await Promise.all([
    makeLabelTexture(renderer, "#F4EFE6", BRAND.navy),
    makeLabelTexture(renderer, "#ffffff", BRAND.orangeLight),
  ]);
  return { rice, carton };
}

function easeInOut(t: number) {
  t = clamp01(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function easeOutBack(t: number) {
  t = clamp01(t);
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
