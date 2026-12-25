import { T, TAU, mat, cyl, lathe, group, place, ring, box, many, ball, clamp, ramp } from './kit.js';
import { cooker as physics } from '../physics.js';

const CUT = [Math.PI * 0.27, Math.PI * 1.5];           // leaves the front open so you can see in
const steam = () => new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.62, roughness: 1, depthWrite: false });
export default {
  id: 'cooker', state: { weight: 100, seal: true, blocked: false }, camera: { dir: [0.12, 0.3, 1], dist: 12.4, target: [0.3, 2.05, 0] },
  controls: [
    { id: 'weight', part: 'weight', label: 'How heavy the whistle weight is', type: 'range', min: 0, max: 150, step: 10, unit: '%' },
    { id: 'seal', part: 'gasket', label: 'Rubber ring in the lid', type: 'toggle', on: 'In', off: 'Missing' },
    { id: 'blocked', part: 'vent', label: 'Steam vent', type: 'toggle', on: 'Blocked', off: 'Clear' },
  ],
  physics,
  build(part) {
    const twoSided = (m) => { m.side = T.DoubleSide; return m; };
    const pot = group(lathe([[0, 0.6], [1.4, 0.6], [1.52, 0.72], [1.55, 2.3], [1.66, 2.34], [1.66, 2.42], [1.5, 2.42], [1.47, 2.3], [1.45, 0.78], [1.36, 0.69], [0, 0.69]], twoSided(mat.steel()), ...CUT),
      place(box(1.15, 0.24, 0.32, mat.rubber(), 0.1), 2.15, 2.18, 0));
    part('pot', pot, [0, 0, -0.6]);
    const lid = group(lathe([[0.1, 2.98], [0.5, 2.95], [1.2, 2.72], [1.56, 2.5], [1.56, 2.44], [1.5, 2.44], [1.18, 2.65], [0.5, 2.87], [0.1, 2.9]], twoSided(mat.steel()), ...CUT),
      place(box(1.15, 0.2, 0.3, mat.rubber(), 0.1), 2.1, 2.53, 0));
    part('lid', lid, [0, 0.72, -0.3]);
    const gasket = place(ring(1.5, 0.055, mat.red(), CUT[1]), 0, 2.43, 0); gasket.geometry.rotateZ(-Math.PI / 2 - CUT[0] - CUT[1] + TAU / 1); gasket.geometry.rotateX(Math.PI / 2);
    part('gasket', gasket, [0, 0.36, 0.2]);
    const vent = group(place(cyl(0.07, 0.42, mat.brass()), 0, 3.12, 0)); const cork = place(cyl(0.12, 0.14, mat.rubber()), 0, 3.38, 0); vent.add(cork);
    part('vent', vent, [0, 0.98, 0.3]);
    const weight = group(place(cyl(0.3, 0.4, mat.dark(), { top: 0.24 }), 0, 0.2, 0), place(cyl(0.1, 0.2, mat.dark()), 0, 0.48, 0), place(ball(0.15, mat.rubber()), 0, 0.62, 0));
    weight.position.y = 3.24; part('weight', weight, [0, 1.3, 0.3]);
    const safety = group(place(cyl(0.12, 0.14, mat.red()), -0.82, 2.93, 0.12)); part('safety', safety, [-0.5, 0.95, 0.4]);
    const water = place(cyl(1.4, 0.95, mat.water()), 0, 1.18, 0); part('water', water, [0, 0, 0]);
    const dal = many(new T.SphereGeometry(0.075, 12, 8), new T.MeshStandardMaterial({ color: 0xffb020, roughness: 0.7, emissive: 0x7a3d00, emissiveIntensity: 1 }), 90);
    const seeds = Array.from({ length: 90 }, (_, i) => { const a = i * 2.39996, r = 1.25 * Math.sqrt((i + 0.5) / 90); return [Math.cos(a) * r, 0.77 + (i % 3) * 0.055, Math.sin(a) * r, i * 1.7]; });
    water.add(dal); dal.position.y = -1.18;
    const bubbles = many(new T.SphereGeometry(0.05, 10, 8), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }), 46); water.add(bubbles); bubbles.position.y = -1.18;
    const inside = many(new T.SphereGeometry(0.085, 10, 8), steam(), 70), out = many(new T.SphereGeometry(0.13, 12, 10), steam(), 60);
    part.extra(inside); part.extra(out);
    const burner = group(place(cyl(0.95, 0.12, mat.dark()), 0, 0.12, 0));
    const flames = many(new T.ConeGeometry(0.075, 0.34, 10), new T.MeshBasicMaterial({ color: 0x3f8cff }), 22); burner.add(flames);
    part('flame', burner, [0, 0, 0.0]);

    let t = 0, heat = 1;
    return {
      update(dt, s) {
        t += dt; const p = physics(s); heat += (p.gauge - heat) * clamp(dt * 1.6);
        gasket.visible = s.seal; cork.visible = s.blocked;
        const has = s.weight > 0; weight.visible = has; weight.scale.setScalar(has ? 0.72 + (s.weight / 100) * 0.28 : 1);
        const venting = s.seal && !s.blocked, cycle = (t % 2.6) / 2.6, puff = venting ? (has ? ramp(cycle, 0.45, 0.55) - ramp(cycle, 0.85, 0.98) : 0.7) : 0;
        weight.position.y = 3.24 + puff * 0.1 + (puff > 0.1 && has ? Math.sin(t * 46) * 0.018 : 0) + (s.blocked ? 0.14 : 0); weight.rotation.z = puff > 0.1 && has ? Math.sin(t * 39) * 0.05 : 0;
        const pop = p.safety ? ramp((t % 4) / 4, 0, 0.12) : 0; safety.children[0].position.y = 2.93 + pop * 0.7; safety.children[0].rotation.z = pop * 0.9;
        dal.each((i, o) => { const q = seeds[i]; o.position.set(q[0], q[1] + Math.abs(Math.sin(t * 3 + q[3])) * 0.07, q[2]); });
        bubbles.each((i, o) => { const u = (t * (0.45 + (i % 5) * 0.08) + i * 0.137) % 1, a = i * 2.4, r = 1.2 * Math.sqrt((i + 0.5) / 46); o.position.set(Math.cos(a) * r, 0.75 + u * 0.88, Math.sin(a) * r); o.scale.setScalar(0.4 + u * 0.8); });
        const count = Math.round(10 + clamp(heat / 2) * 60);                // more pressure, more steam packed in
        inside.each((i, o) => { if (i >= count) return false; const a = i * 2.4 + t * (0.5 + (i % 4) * 0.18), r = 1.22 * Math.sqrt(((i * 7) % 70 + 0.5) / 70); o.position.set(Math.cos(a) * r, 1.82 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2.2 + i)) * (1.5 - r * 0.6), Math.sin(a) * r); });
        const leak = !s.seal;
        out.each((i, o) => {
          const u = (t * 0.8 + i * 0.6180) % 1; let x = 0, y = 3.45, z = 0, k = puff;
          if (p.safety) { x = -0.82; y = 3.05; z = 0.12; k = pop; }
          if (leak) { const a = i * 2.39996, r = 1.6 + u * (0.35 + (i % 5) * 0.16); x = Math.sin(a) * r; z = Math.cos(a) * r; y = 2.45; k = 0.75; o.position.set(x, y + u * (0.25 + (i % 4) * 0.2), z); }
          else o.position.set(x + Math.sin(i * 5 + t) * 0.32 * u, y + u * 1.35, z + Math.cos(i * 3.1) * 0.28 * u);
          if (k < 0.08) return false; o.scale.setScalar((0.35 + u * 1.5) * k * (1 - u * u));
        });
        flames.each((i, o) => { const a = (i / 22) * TAU; o.position.set(Math.cos(a) * 0.8, 0.33, Math.sin(a) * 0.8); o.scale.y = 0.8 + 0.3 * Math.sin(t * 17 + i * 2.1); });
      },
    };
  },
};
