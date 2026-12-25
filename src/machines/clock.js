import { T, TAU, mat, group, place, disc, box, plate, gear, cyl, ramp, ball } from './kit.js';
import { clock as physics } from '../physics.js';

const TOP = 4.05, WHEEL_Y = 3.25, CM = 1 / 40;        // one unit is 40 cm of pendulum
export default {
  id: 'clock', state: { length: 99.4, mass: 1, place: 'Earth' }, camera: { dir: [0.3, 0.12, 1], dist: 13.6, target: [0.1, 2.3, 0] },
  controls: [
    { id: 'length', part: 'pendulum', label: 'Pendulum length', type: 'range', min: 50, max: 150, step: 0.2, unit: 'cm' },
    { id: 'mass', part: 'bob', label: 'Weight of the bob', type: 'range', min: 0.5, max: 5, step: 0.5, unit: 'kg' },
    { id: 'place', part: 'pendulum', label: 'Where the clock hangs', type: 'choice', options: ['Moon', 'Mars', 'Earth', 'Jupiter'] },
  ],
  physics,
  build(part) {
    const back = group(place(box(1.9, 4.75, 0.12, mat.wood(), 0.05), 0, 2.42, -1.05), place(box(2.5, 0.16, 1.5, mat.wood(), 0.05), 0, 0.09, -0.6));
    part('case', back, [0, 0, -1.3]);
    const face = group(place(disc(0.8, 0.05, mat.cream(), { seg: 80 }), 0, WHEEL_Y, -0.4));
    for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, long = i % 5 === 0; const m = box(long ? 0.035 : 0.014, long ? 0.12 : 0.06, 0.012, mat.rubber(), 0.004); m.position.set(Math.sin(a) * 0.71, WHEEL_Y + Math.cos(a) * 0.71, -0.368); m.rotation.z = -a; face.add(m); }
    part('face', face, [0, 0, -0.55]);
    const wheel = gear(30, 0.44, 0.56, 0.06, mat.brass(), { lean: 0.62, holes: Array.from({ length: 5 }, (_, i) => [Math.cos(i * TAU / 5) * 0.26, Math.sin(i * TAU / 5) * 0.26, 0.09]) });
    const wheelG = group(wheel, disc(0.06, 0.62, mat.dark())); place(wheelG, 0, WHEEL_Y, 0); part('wheel', wheelG, [0, -0.05, 0.75]);
    const hand = group(place(box(0.03, 0.74, 0.02, mat.red(), 0.008), 0, 0.27, 0), disc(0.07, 0.05, mat.red())); place(hand, 0, WHEEL_Y, 0.3); part('hand', hand, [0, 0, 1.75]);

    const s = new T.Shape(); const y0 = 0;
    s.moveTo(-0.07, y0 + 0.1); s.lineTo(0.07, y0 + 0.1); s.quadraticCurveTo(0.42, 0.02, 0.56, -0.44); s.lineTo(0.47, -0.52); s.lineTo(0.43, -0.42); s.quadraticCurveTo(0.3, -0.12, 0, -0.1); s.quadraticCurveTo(-0.3, -0.12, -0.43, -0.42); s.lineTo(-0.53, -0.47); s.lineTo(-0.56, -0.4); s.quadraticCurveTo(-0.42, 0.02, -0.07, 0.1);
    const anchor = group(plate(s, 0.08, mat.steel()), disc(0.06, 1.3, mat.dark())); place(anchor, 0, TOP, 0); part('anchor', anchor, [0, 0.5, 1.15]);

    const rodM = cyl(0.028, 1, mat.steel()), bob = group(disc(0.36, 0.12, mat.brass(), { seg: 72 }), place(disc(0.25, 0.15, mat.brass()), 0, 0, 0));
    const pend = group(rodM); place(pend, 0, TOP, 0.56); part('pendulum', pend, [-1.55, 0, 0.6]);
    const bobPivot = group(bob); place(bobPivot, 0, TOP, 0.56); part('bob', bobPivot, [-1.55, -0.45, 0.9]);
    const cord = cyl(0.012, 1, mat.rubber()), drive = group(place(cyl(0.15, 0.5, mat.dark()), 0, 0, 0), place(ball(0.05, mat.steel()), 0, 0.3, 0));
    const weightG = group(cord, drive); place(weightG, 0.62, WHEEL_Y, -0.02); part('weight', weightG, [1.0, 0, 0.6]);
    cord.scale.y = 1.35; cord.position.y = -0.67; drive.position.y = -1.6;

    let phase = 0;
    return {
      update(dt, st) {
        const p = physics(st); phase += dt / p.period;
        const len = st.length * CM, swing = Math.sin(phase * TAU);
        rodM.scale.y = len; rodM.position.y = -len / 2; bob.position.y = -len;
        bob.scale.setScalar(0.72 + Math.cbrt(st.mass) * 0.28);
        pend.rotation.z = bobPivot.rotation.z = swing * 0.14; anchor.rotation.z = swing * 0.11;
        const half = phase * 2 + 0.5, n = Math.floor(half), f = half - n;   // one step for each half swing
        const a = (n + ramp(f, 0.0, 0.16)) * (TAU / 60);
        wheelG.rotation.z = -a; hand.rotation.z = -a;
        drive.position.y = -1.6 - ((phase * 0.004) % 0.4);
      },
    };
  },
};
