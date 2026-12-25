import { T, mat, rod, box, cyl, group, place, plate, spring, ramp, clamp, ring } from './kit.js';
import { lock as physics } from '../physics.js';

const AXIS = 1.45, R = 0.52, SHEAR = AXIS + R, CAP = SHEAR + 1.35;
const PIN_X = (i) => -1.02 + i * 0.44;
const REST = AXIS - 0.3;                              // where a pin sits with no key
const CUTS = [0.3, 0.12, 0.38, 0.2, 0.33, 0.16];      // key height under each pin
const MM = 0.16;

export default {
  id: 'lock', state: { error: 0, pins: 5 }, camera: { dir: [-0.32, 0.26, 1], dist: 12.6, target: [-0.95, 1.95, 0] },
  controls: [
    { id: 'error', part: 'key', label: 'One notch on the key cut wrong by', type: 'range', min: 0, max: 1, step: 0.05, unit: 'mm' },
    { id: 'pins', part: 'drivers', label: 'Pins inside', type: 'range', min: 1, max: 6, step: 1, unit: 'pins' },
  ],
  physics,
  build(part) {
    const housing = group(place(box(3.1, 1.5, 0.62, mat.shell(0.2)), 0.1, SHEAR + 0.72, 0), place(rod(0.82, 3.1, mat.shell(0.13), { open: true }), 0.1, AXIS, 0),
      place(box(3.1, 0.1, 0.66, mat.dark()), 0.1, CAP + 0.1, 0));
    part('housing', housing, [0, 0.45, -1.2]);
    const plug = group(rod(R, 3.14, mat.smoke()), place(ring(R, 0.03, mat.brass()), -1.57, 0, 0), place(ring(R, 0.03, mat.brass()), 1.57, 0, 0));
    plug.children[1].rotation.y = plug.children[2].rotation.y = Math.PI / 2;
    place(plug, 0.1, AXIS, 0);
    const cam = place(box(0.12, 0.95, 0.26, mat.red()), 1.66, 0.2, 0); plug.add(cam);
    part('plug', plug, [0.4, 0, 0]);

    const keyMesh = plate([[0, 0], [1, 0], [1, 0.1]], 0.11, mat.brass(), { bevel: 0.01 });
    const bow = group(place(disc3(), -2.72, 0, 0)); 
    const key = group(keyMesh, bow); place(key, 0, AXIS, 0);
    part('key', key, [0.95, -0.62, 1.0]);
    function disc3() { const s = new T.Shape(); s.absarc(0, 0, 0.6, 0, Math.PI * 2); return plate(s, 0.12, mat.brass(), { holes: [[-0.24, 0, 0.17]] }); }

    const lower = group(), upper = group(), coils = group(), low = [], up = [], sp = [];
    for (let i = 0; i < 6; i++) {
      const a = cyl(0.13, 1, mat.copper()), b = cyl(0.13, 0.44, mat.steel()), c = spring(0.095, 0.018, 7, mat.dark());
      lower.add(a); upper.add(b); coils.add(c); low.push(a); up.push(b); sp.push(c);
    }
    const lowerPivot = group(lower); place(lowerPivot, 0, AXIS, 0);
    part('keypins', lowerPivot, [0, 0, 1.35]);
    part('drivers', upper, [0, 0.35, 1.35]);
    part('springs', coils, [0, 0.85, 1.35]);
    const line = place(box(3.1, 0.018, 0.64, new T.MeshBasicMaterial({ color: 0xffc21a })), 0.1, SHEAR, 0);
    line.castShadow = false; part.extra(line);

    let t = 0, was = '';
    const wrongAt = (s) => Math.min(2, s.pins - 1);
    const cut = (i, s) => CUTS[i] - (i === wrongAt(s) ? s.error * MM * 1.6 : 0);
    const profile = (x, s) => {                       // top edge of the key blade, in key space
      if (x > 1.62) return -9;
      if (x > 1.36) return 0.36 - ((x - 1.36) / 0.26) * 0.62;
      let y = 0.36;
      for (let i = 0; i < 6; i++) y = Math.min(y, cut(i, s) - 0.34 + Math.max(0, Math.abs(x - PIN_X(i)) - 0.07) * 1.9);
      return y;
    };
    return {
      update(dt, s, rest) {
        t = rest ? 0 : (t + dt) % 6.4;
        const sig = s.error + '/' + s.pins;
        if (sig !== was) {
          was = sig; const pts = [[-2.25, -0.3], [1.36, -0.3]];
          for (let x = 1.62; x >= -1.5; x -= 0.035) pts.push([x, Math.max(-0.3, profile(x, s))]);
          pts.push([-1.6, 0.36], [-2.25, 0.36]);
          keyMesh.geometry.dispose(); keyMesh.geometry = plate(pts, 0.11, keyMesh.material, { bevel: 0.008 }).geometry;
        }
        const ok = physics(s).turns;
        const slide = -(1 - ramp(t, 0.1, 1.5) + ramp(t, 5.1, 6.3)) * 2.55;
        const turn = ok ? ramp(t, 2.1, 3.1) - ramp(t, 3.9, 4.8) : Math.sin(clamp((t - 2.1) / 1.6) * Math.PI * 6) * 0.035;
        const rot = turn * Math.PI / 2;
        plug.rotation.x = rot; lowerPivot.rotation.x = rot; key.position.x = slide; key.rotation.x = rot;
        for (let i = 0; i < 6; i++) {
          const on = i < s.pins; low[i].visible = up[i].visible = sp[i].visible = on;
          const len = SHEAR - AXIS - (CUTS[i] - 0.34);                    // made to match the right key
          const base = Math.max(REST - AXIS, profile(PIN_X(i) - slide, s));
          low[i].scale.y = len; low[i].position.set(PIN_X(i), base + len / 2, 0);
          const seat = Math.max(AXIS + base + len, rot > 0.05 ? SHEAR : 0);
          up[i].position.set(PIN_X(i), seat + 0.22, 0);
          sp[i].position.set(PIN_X(i), seat + 0.44, 0); sp[i].scale.y = CAP + 0.05 - (seat + 0.44);
        }
      },
    };
  },
};
