import { T, mat, group, place, box, many, plate, clamp, lerp, smooth, ring } from './kit.js';
import { zip as physics } from '../physics.js';

const N = 34, PITCH = 0.158, HALF = (N * PITCH) / 2, HOLE = 12, Y = 0.95;
export default {
  id: 'zip', state: { gap: 100, wedge: true, missing: 0 }, camera: { dir: [0.05, 1.15, 1], dist: 12.4, target: [0, 0.8, 0.05] },
  controls: [
    { id: 'gap', part: 'slider', label: 'How wide the slider has stretched', type: 'range', min: 100, max: 120, step: 1, unit: '%' },
    { id: 'missing', part: 'teeth', label: 'Teeth missing in a row', type: 'range', min: 0, max: 3, step: 1, unit: 'teeth' },
    { id: 'wedge', part: 'wedge', label: 'Wedge inside the slider', type: 'toggle', on: 'There', off: 'Gone' },
  ],
  physics,
  build(part) {
    const tooth = plate([[-0.05, -0.02], [0.05, -0.02], [0.05, 0.13], [0.078, 0.2], [0.05, 0.27], [-0.05, 0.27], [-0.02, 0.2], [-0.05, 0.13]], 0.15, mat.brass(), { bevel: 0.008 }).geometry;
    tooth.rotateX(Math.PI / 2);
    const make = (side, color) => {
      const teeth = many(tooth, mat.brass(), N);
      const geo = new T.PlaneGeometry(1, 1, N * 2, 1); const m = mat[color](); m.side = T.DoubleSide;
      const tape = new T.Mesh(geo, m); tape.receiveShadow = tape.castShadow = true; tape.frustumCulled = false;
      return { side, teeth, tape };
    };
    const A = make(1, 'red'), B = make(-1, 'red');
    part('tape', place(group(A.tape, B.tape), 0, Y, 0), [0, -0.45, 0]);
    part('teeth', place(group(A.teeth, B.teeth), 0, Y, 0), [0, 0.25, 0]);
    const shape = new T.Shape(); shape.moveTo(-0.42, -0.27); shape.lineTo(-0.05, -0.29); shape.quadraticCurveTo(0.2, -0.36, 0.42, -0.62); shape.lineTo(0.5, -0.5); shape.lineTo(0.5, 0.5); shape.lineTo(0.42, 0.62); shape.quadraticCurveTo(0.2, 0.36, -0.05, 0.29); shape.lineTo(-0.42, 0.27); shape.closePath();
    const wall = () => { const p = plate(shape, 0.05, mat.shell(0.42)); p.geometry.rotateX(Math.PI / 2); return p; };
    const topP = place(wall(), 0, 0.2, 0), low = place(wall(), 0, -0.2, 0);
    const loop = ring(0.13, 0.035, mat.steel()); loop.position.set(-0.05, 0.3, 0);
    const pull = group(place(box(0.95, 0.05, 0.3, mat.steel(), 0.02), -0.55, 0, 0)); pull.position.set(-0.05, 0.38, 0); pull.rotation.z = -0.12;
    const slider = place(group(topP, low, loop, pull), 0, Y, 0); part('slider', slider, [0, 0.95, 0]);
    const wedgeM = plate([[0.02, 0], [0.42, -0.2], [0.5, -0.15], [0.5, 0.15], [0.42, 0.2]], 0.34, mat.sky()); wedgeM.geometry.rotateX(Math.PI / 2);
    const wedge = place(group(wedgeM), 0, Y, 0); part('wedge', wedge, [1.1, 0.95, 0]);

    let t = 0, zipped = -2;
    const near = (x, xs, s, p, side) => {              // how far this side sits from the middle at x
      const d = p.opens ? x - xs : Math.min(x - xs, x - zipped + 0.05); const open = smooth((d + 0.05) / 0.62) * 0.36 + Math.max(0, d - 0.55) * 0.34;
      let shut = 0;
      if (!p.locks) shut = smooth((-d - 0.3) / 1.2) * lerp(0.42, 0.2, clamp(p.grip / 0.35));
      const hx = -HALF + (HOLE + (s.missing - 1) / 2) * PITCH;
      if (s.missing > 1 && d < 0) shut += Math.exp(-(((x - hx) / (0.2 + s.missing * 0.1)) ** 2)) * 0.11 * s.missing * smooth((-d - 0.2) / 0.5);
      if (!p.opens && x < zipped) return shut;
      return d > -0.05 ? Math.max(shut, open) : shut;
    };
    return {
      update(dt, s, rest) {
        t = rest ? 1.55 : (t + dt) % 7; const p = physics(s);
        const go = t < 3 ? smooth(t / 3) : t < 3.8 ? 1 : 1 - smooth((t - 3.8) / 3);
        const xs = lerp(-HALF + 0.35, HALF - 0.35, go); if (t < 0.05) zipped = -9; zipped = Math.max(zipped, xs);
        slider.position.x = wedge.position.x = xs; wedge.visible = s.wedge;
        const w = 1 + ((s.gap - 100) / 100) * 1.8; topP.position.y = 0.2 * w; low.position.y = -0.2 * w; loop.position.y = 0.3 * w; pull.position.y = 0.38 * w;
        for (const S of [A, B]) {
          S.teeth.each((i, o) => {
            if (S.side === 1 && s.missing && i >= HOLE && i < HOLE + s.missing) return false;
            const x = -HALF + i * PITCH + (S.side === 1 ? 0 : PITCH / 2), z = near(x, xs, s, p, S.side);
            const slope = near(x + 0.05, xs, s, p, S.side) - z;
            o.position.set(x, 0, S.side * (z + 0.2)); o.rotation.y = S.side === 1 ? Math.PI - slope * 12 * 0.6 : slope * 12 * 0.6;
            if (S.side === 1) o.scale.x = 1;
          });
          const pos = S.tape.geometry.attributes.position, c = N * 2 + 1;
          for (let i = 0; i < c; i++) {
            const x = -HALF - 0.1 + (i / (c - 1)) * (HALF * 2 + 0.2), z = near(x, xs, s, p, S.side);
            pos.setXYZ(i, x, 0, S.side * (z + 0.17)); pos.setXYZ(i + c, x, -0.03, S.side * (z + 1.05));
          }
          pos.needsUpdate = true; S.tape.geometry.computeVertexNormals();
        }
      },
    };
  },
};
