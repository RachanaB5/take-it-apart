import { T, TAU, mat, rod, group, place, ring, spring, ramp, gear, lathe, box, ball, clamp } from './kit.js';
import { pen as physics } from '../physics.js';

const Y = 1.7, TRAVEL = 0.42;
export default {
  id: 'pen', state: { spring: 100, notch: true }, camera: { dir: [0.18, 0.42, 1], dist: 10.2, target: [0.05, 1.65, 0] },
  controls: [
    { id: 'spring', part: 'spring', label: 'Spring strength', type: 'range', min: 0, max: 200, step: 10, unit: '%' },
    { id: 'notch', part: 'notches', label: 'Shallow slots that hold the tip out', type: 'toggle', on: 'There', off: 'Filed off' },
  ],
  physics,
  build(part) {
    const tilt = group(); tilt.position.y = Y; tilt.rotation.z = 0.1; part.root(tilt);
    const HALF = [Math.PI * 0.25, Math.PI * 1.3];
    const shell = (r, h, m, x, top) => { const c = rod(r, h, m, { open: true, start: HALF[0], len: HALF[1], top }); m.side = T.DoubleSide; c.position.x = x; return c; };
    const barrel = group(shell(0.46, 3.3, mat.blue(), 0.15), shell(0.13, 0.75, mat.steel(), -1.87, 0.46));
    const clip = place(box(1.35, 0.07, 0.2, mat.steel()), 1.05, 0.66, 0); barrel.add(clip, place(box(0.12, 0.24, 0.2, mat.steel()), 1.66, 0.56, 0));
    part('barrel', barrel, [0, 0.8, -0.6]);

    const refill = group(place(rod(0.13, 2.5, mat.cream()), -0.35, 0, 0), place(rod(0.045, 0.62, mat.brass(), { top: 0.13 }), -1.9, 0, 0),
      place(ball(0.052, mat.dark()), -2.23, 0, 0), place(rod(0.19, 0.07, mat.brass()), -0.98, 0, 0));
    part('refill', refill, [-0.1, 0.02, 0.4]);
    const coil = spring(0.21, 0.026, 9, mat.steel()); coil.rotation.z = Math.PI / 2;
    part('spring', coil, [0.1, -0.55, 0.7]);

    const cam = group(); const star = gear(4, 0.2, 0.36, 0.34, mat.red(), { hole: 0.03 }); star.geometry.rotateY(Math.PI / 2);
    cam.add(star, place(rod(0.17, 0.36, mat.red()), -0.28, 0, 0)); part('cam', cam, [-0.35, -0.6, 0.7]);

    const notches = group(); const nm = mat.brass();
    for (let i = 0; i < 4; i++) { const p = group(place(box(0.3, 0.1, 0.17, nm.clone()), 0, 0.4, 0)); p.rotation.x = (i / 4) * TAU + TAU / 8; notches.add(p); }
    notches.position.x = 0.72; const band = ring(0.435, 0.03, mat.brass()); band.rotation.set(0, Math.PI / 2, 0);
    notches.add(band);
    part('notches', notches, [0.75, -0.6, 0.7]);

    const button = group(place(rod(0.27, 1.15, mat.steel()), 0.6, 0, 0), place(ball(0.27, mat.steel()), 1.17, 0, 0));
    part('button', button, [0.3, 0.02, 0.4]);

    let t = 0, clicks = 0, held = 0;
    return {
      update(dt, s, rest) {
        const T0 = 2.2; t += rest ? 0 : dt;
        if (t >= T0) { t -= T0; clicks++; held = s.notch ? 1 - held : 0; }
        const p = physics(s), press = ramp(t, 0.25, 0.6) - ramp(t, 0.85, 1.15);
        const next = s.notch ? 1 - held : 0;
        const from = p.returns ? held : 1, to = p.returns ? next : 1;
        const settle = t < 0.7 ? from : to;
        const push = press * 1.16;
        const x = clamp(Math.max(settle * ramp(t, t < 0.7 ? -1 : 0.85, t < 0.7 ? 0 : 1.15) + (t < 0.7 ? 0 : from * 0), push, p.returns ? 0 : 1), 0, 1.16);
        const pos = t < 0.7 ? Math.max(from, push) : Math.max(to, x === 0 ? 0 : push);
        refill.position.x = -pos * TRAVEL;
        cam.position.x = 1.12 - pos * TRAVEL;
        cam.rotation.x = (clicks + ramp(t, 0.55, 0.95)) * (TAU / 8);
        const loose = p.returns ? 0 : 1 - press;
        button.position.x = 1.18 - (loose ? press * TRAVEL * 1.16 : pos * TRAVEL);
        const right = -1.02 + refill.position.x;
        coil.position.x = right; coil.scale.y = Math.max(0.12, right + 1.9); // the coil runs from the collar to the nose
        coil.visible = s.spring > 0;
      },
    };
  },
};
