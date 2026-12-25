import { T, TAU, mat, gear, disc, ring, box, group, place, many, cyl, plate, gearShape } from './kit.js';
import { bike as physics } from '../physics.js';

const S = 1 / 160;                       // one unit is 160 mm, so the parts are drawn to true scale
const PITCH = 12.7 * S;                  // chain pitch, half an inch
const rOf = (n) => (PITCH * n) / TAU;
const REAR = [-1.15, 2.2, 0], FRONT = [1.55, 2.02, 0], WHEEL_R = 334 * S;

export default {
  id: 'bike', state: { front: 44, rear: 18, chain: true }, camera: { dir: [0.42, 0.2, 1], dist: 15, target: [-0.1, 2.05, 0] },
  controls: [
    { id: 'rear', part: 'rear', label: 'Teeth on the back gear', type: 'range', min: 11, max: 34, step: 1, unit: 'teeth' },
    { id: 'front', part: 'front', label: 'Teeth on the front gear', type: 'range', min: 28, max: 52, step: 1, unit: 'teeth' },
    { id: 'chain', part: 'chain', label: 'Chain', type: 'toggle', on: 'On', off: 'Off' },
  ],
  physics,
  build(part) {
    const wheel = group(ring(WHEEL_R - 0.07, 0.085, mat.rubber()), ring(WHEEL_R - 0.2, 0.05, mat.steel()), disc(0.13, 0.42, mat.dark()));
    const spokes = many(new T.CylinderGeometry(0.009, 0.009, 1, 6), mat.steel(), 28);
    spokes.each((i, o) => {
      const a = (i / 28) * TAU, r = WHEEL_R - 0.2;
      o.position.set((Math.cos(a) * r) / 2, (Math.sin(a) * r) / 2, i % 2 ? 0.05 : -0.05);
      o.rotation.z = a - Math.PI / 2; o.scale.y = r;
    });
    const valve = place(box(0.13, 0.3, 0.13, new T.MeshStandardMaterial({ color: 0xffc21a, roughness: 0.5 })), 0, WHEEL_R - 0.36, 0);
    wheel.add(spokes, valve); wheel.position.set(...REAR);
    part('wheel', wheel, [-0.5, 0, -1.7]);

    const rearGear = group(gear(18, rOf(18) - 0.035, rOf(18) + 0.03, 0.05, mat.brass()));
    rearGear.position.set(REAR[0], REAR[1], 0.32);
    part('rear', rearGear, [-0.3, 0.1, 1.25]);

    const ringGear = gear(44, rOf(44) - 0.035, rOf(44) + 0.03, 0.05, mat.steel());
    const frontGear = group(ringGear); frontGear.position.set(FRONT[0], FRONT[1], 0.32);
    part('front', frontGear, [0.7, 0, 0.5]);

    const crank = (side) => {
      const g = group(place(box(0.16, 1.2, 0.09, mat.dark(), 0.07), 0, 0.53, 0.14 * side));
      const pedal = place(box(0.5, 0.13, 0.42, mat.rubber()), 0, 1.06, 0.42 * side); g.add(pedal); g.userData.pedal = pedal; return g;
    };
    const near = crank(1), far = crank(-1); far.rotation.z = Math.PI; far.position.z = -0.62;
    const cranks = group(near, far, disc(0.13, 1.0, mat.dark())); cranks.position.set(FRONT[0], FRONT[1], 0.32);
    part('pedals', cranks, [1.5, 0, 1.5]);

    const links = many(new T.BoxGeometry(PITCH * 0.96, 0.052, 0.085), mat.dark(), 140);
    const chain = group(links); chain.position.z = 0.32;
    part('chain', chain, [0.2, 0.1, 2.1]);

    const bar = box(2.72, 0.11, 0.11, mat.red()); bar.position.set((REAR[0] + FRONT[0]) / 2, (REAR[1] + FRONT[1]) / 2, -0.14);
    bar.rotation.z = Math.atan2(FRONT[1] - REAR[1], FRONT[0] - REAR[0]);
    part('frame', bar, [0, -0.1, -0.7]);

    const road = many(new T.BoxGeometry(0.5, 0.012, 0.09), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }), 14);
    road.castShadow = false;
    part.extra(road);

    let angle = 0, wheelA = 0, built = {};
    const rebuild = (s) => {
      if (built.rear !== s.rear) { rearGear.children[0].geometry.dispose(); rearGear.children[0].geometry = gear(s.rear, rOf(s.rear) - 0.035, rOf(s.rear) + 0.03, 0.05, rearGear.children[0].material).geometry; }
      if (built.front !== s.front) {
        const holes = Array.from({ length: 5 }, (_, i) => [Math.cos(i * TAU / 5) * rOf(s.front) * 0.6, Math.sin(i * TAU / 5) * rOf(s.front) * 0.6, rOf(s.front) * 0.2]);
        ringGear.geometry.dispose(); ringGear.geometry = plate(gearShape(s.front, rOf(s.front) - 0.035, rOf(s.front) + 0.03), 0.05, ringGear.material, { bevel: 0.006, holes }).geometry;
      }
      built = { rear: s.rear, front: s.front };
    };
    return {
      update(dt, s) {
        rebuild(s);
        const r1 = rOf(s.rear), r2 = rOf(s.front), ratio = s.front / s.rear;
        const da = dt * TAU * 0.42;                       // slowed down so the eye can follow
        angle += da; if (s.chain) wheelA += da * ratio;
        cranks.rotation.z = -angle; frontGear.rotation.z = -angle; rearGear.rotation.z = -wheelA; wheel.rotation.z = -wheelA;
        near.userData.pedal.rotation.z = angle; far.userData.pedal.rotation.z = angle - Math.PI;
        road.each((i, o) => { const span = 9; o.position.set(((((i / 14) * span - wheelA * WHEEL_R) % span) + span) % span - span / 2 + REAR[0] * 0.2, 0.012, 0); });
        chain.visible = s.chain;
        const dx = FRONT[0] - REAR[0], dy = FRONT[1] - REAR[1], d = Math.hypot(dx, dy), tilt = Math.atan2(dy, dx);
        const al = Math.asin((r2 - r1) / d), th = Math.PI / 2 + al, L = Math.sqrt(d * d - (r2 - r1) ** 2);
        const a2 = 2 * th * r2, a1 = (TAU - 2 * th) * r1, total = 2 * L + a1 + a2, n = Math.min(140, Math.round(total / PITCH));
        const shift = (angle * r2) % (total / n);
        const at = (r, a, cx) => [cx + r * Math.cos(a), r * Math.sin(a)];
        links.each((i, o) => {
          if (i >= n) return false;
          let u = (i / n) * total + shift, x, y, ang;
          const A = at(r1, th, 0), B = at(r2, th, d), C = at(r2, -th, d), D = at(r1, -th, 0);
          if (u < L) { const t = u / L; x = A[0] + (B[0] - A[0]) * t; y = A[1] + (B[1] - A[1]) * t; ang = al; }
          else if ((u -= L) < a2) { const a = th - u / r2; [x, y] = at(r2, a, d); ang = a - Math.PI / 2; }
          else if ((u -= a2) < L) { const t = u / L; x = C[0] + (D[0] - C[0]) * t; y = C[1] + (D[1] - C[1]) * t; ang = Math.PI - al; }
          else { u -= L; const a = -th - u / r1; [x, y] = at(r1, a, 0); ang = a - Math.PI / 2; }
          const c = Math.cos(tilt), sn = Math.sin(tilt);
          o.position.set(REAR[0] + x * c - y * sn, REAR[1] + x * sn + y * c, 0); o.rotation.z = ang + tilt; o.scale.z = i % 2 ? 1 : 0.6;
        });
      },
    };
  },
};
