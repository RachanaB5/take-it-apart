// Shared shapes and materials that every machine is built from.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { T };
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
/** 0 before a, 1 after b, eased in between. */
export const ramp = (t, a, b) => smooth((t - a) / (b - a));

const metal = (color, roughness = 0.32, metalness = 0.88) => new T.MeshStandardMaterial({ color, metalness, roughness });
const plastic = (color, roughness = 0.5) => new T.MeshStandardMaterial({ color, metalness: 0, roughness });
const glass = (color, opacity) => new T.MeshStandardMaterial({
  color, opacity, transparent: true, roughness: 0.15, metalness: 0, side: T.DoubleSide, depthWrite: false,
});
export const mat = {
  steel: () => metal(0xc9ced2), dark: () => metal(0x59626a, 0.42), brass: () => metal(0xecb84a, 0.34, 0.7),
  copper: () => metal(0xdb7d47, 0.36, 0.65), red: () => plastic(0xd63a26), blue: () => plastic(0x2f6fb5),
  cream: () => plastic(0xf6f1e4, 0.6), rubber: () => plastic(0x1f2426, 0.85), wood: () => plastic(0x9a6236, 0.75),
  white: () => plastic(0xffffff, 0.55), sky: () => plastic(0x77b7dd, 0.6), shell: (o = 0.2) => glass(0xeaf6f2, o),
  water: () => glass(0x4fb0e6, 0.3), smoke: () => glass(0x9fc4d6, 0.28),
};

const shadow = (m, cast = true) => { m.castShadow = cast && !m.material.transparent; m.receiveShadow = !m.material.transparent; return m; };
export const mesh = (geo, material, cast) => shadow(new T.Mesh(geo, material), cast);
export const cyl = (r, h, m, { top = r, seg = 48, open = false, start = 0, len = TAU } = {}) =>
  mesh(new T.CylinderGeometry(top, r, h, seg, 1, open, start, len), m);
/** A cylinder lying along x. */
export const rod = (r, h, m, o) => { const c = cyl(r, h, m, o); c.geometry.rotateZ(-Math.PI / 2); return c; };
/** A cylinder lying along z. */
export const disc = (r, h, m, o) => { const c = cyl(r, h, m, o); c.geometry.rotateX(Math.PI / 2); return c; };
export const box = (w, h, d, m, r = 0.04) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m);
export const ball = (r, m) => mesh(new T.SphereGeometry(r, 32, 20), m);
export const ring = (R, r, m, arc = TAU) => mesh(new T.TorusGeometry(R, r, 16, 96, arc), m);
export const lathe = (pts, m, start = 0, len = TAU) =>
  mesh(new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), 72, start, len), m);
export function plate(points, depth, m, { bevel = 0.012, holes = [] } = {}) {
  const s = points instanceof T.Shape ? points : new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  holes.forEach(([x, y, r]) => { const h = new T.Path(); h.absarc(x, y, r, 0, TAU, true); s.holes.push(h); });
  const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 28 });
  g.translate(0, 0, -depth / 2);
  return mesh(g, m);
}
/** Gear outline. `lean` above 0 makes ratchet teeth. */
export function gearShape(teeth, root, tip, lean = 0) {
  const s = new T.Shape(); const step = TAU / teeth;
  const at = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts = lean ? [[root, a], [tip, a + step * lean], [tip, a + step * (lean + 0.08)], [root, a + step * 0.98]]
      : [[root, a], [root, a + step * 0.22], [tip, a + step * 0.4], [tip, a + step * 0.6], [root, a + step * 0.78]];
    pts.forEach(([r, b], j) => (i === 0 && j === 0 ? s.moveTo(...at(r, b)) : s.lineTo(...at(r, b))));
  }
  s.closePath();
  return s;
}
export const gear = (teeth, root, tip, depth, m, { hole = 0.06, lean = 0, holes = [] } = {}) =>
  plate(gearShape(teeth, root, tip, lean), depth, m, { bevel: 0.006, holes: [[0, 0, hole], ...holes] });
/** A coil of unit length along y, so scale.y sets its real length. */
export function spring(R, wire, coils, m) {
  class Helix extends T.Curve {
    getPoint(t, o = new T.Vector3()) { const a = t * coils * TAU; return o.set(R * Math.cos(a), t, R * Math.sin(a)); }
  }
  return mesh(new T.TubeGeometry(new Helix(), coils * 22, wire, 8), m);
}
export const group = (...kids) => { const g = new T.Group(); if (kids.length) g.add(...kids); return g; };
export const place = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; };
export function swapGeometry(target, source) { target.geometry.dispose(); target.geometry = source.geometry; }
const dummy = new T.Object3D();
/** Many copies of one shape, positioned by fn(i, object). Return false to hide a copy. */
export function many(geo, material, count) {
  const m = new T.InstancedMesh(geo, material, count);
  m.castShadow = !material.transparent; m.frustumCulled = false;
  m.each = (fn) => {
    for (let i = 0; i < count; i++) {
      dummy.position.set(0, 0, 0); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
      if (fn(i, dummy) === false) dummy.scale.setScalar(0);
      dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}
export function arrow(color) {
  const m = new T.MeshStandardMaterial({ color, roughness: 0.5 });
  const shaft = cyl(0.045, 1, m), head = cyl(0.13, 0.26, m, { top: 0.001 });
  const g = group(shaft, head);
  g.setLength = (l) => { const s = Math.max(0.02, l - 0.26); shaft.scale.y = s; shaft.position.y = s / 2; head.position.y = s + 0.13; };
  return g;
}
