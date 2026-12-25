import { T, TAU, mat, group, place, plate, disc, ring, box, ramp, clamp, arrow } from './kit.js';
import { scissors as physics } from '../physics.js';

const CM = 0.27, Y = 1.75;
export default {
  id: 'scissors', state: { cut: 4, handle: 8, loose: false }, camera: { dir: [0.22, 0.5, 1], dist: 13, target: [0.1, 1.7, 0] },
  controls: [
    { id: 'cut', part: 'card', label: 'Distance from the screw to the cut', type: 'range', min: 1, max: 12, step: 0.5, unit: 'cm' },
    { id: 'handle', part: 'bladeA', label: 'Handle length', type: 'range', min: 4, max: 12, step: 0.5, unit: 'cm' },
    { id: 'loose', part: 'screw', label: 'Screw', type: 'toggle', on: 'Loose', off: 'Tight' },
  ],
  physics,
  build(part) {
    // Seen from the front: blades open and close up and down, and the card stands across them.
    const blade = (side, color) => {
      const b = plate([[-0.32, -0.05 * side], [-0.1, 0.24 * side], [0.5, 0.27 * side], [12.6 * CM, 0.03 * side], [12.6 * CM, 0], [0.2, -0.03 * side], [-0.2, -0.24 * side]], 0.05, mat.steel(), { bevel: 0.008 });
      const arm = box(1, 0.17, 0.1, mat[color](), 0.05), loop = ring(0.42, 0.09, mat[color]()); loop.scale.set(1.25, 0.9, 1);
      const g = group(b, arm, loop); g.position.set(0, Y, 0.045 * side);
      g.size = (cm) => { const L = cm * CM; arm.scale.x = Math.max(0.1, L - 0.35); arm.position.set(-0.15 - arm.scale.x / 2, -0.12 * side - 0.03 * side, 0); arm.rotation.z = 0.12 * side; loop.position.set(-L - 0.28, -0.38 * side, 0); };
      return g;
    };
    const a = blade(1, 'red'), b = blade(-1, 'red');
    part('bladeA', a, [0, 0.55, 0.4]); part('bladeB', b, [0, -0.55, -0.4]);
    const screw = group(disc(0.13, 0.26, mat.brass()), place(box(0.19, 0.035, 0.03, mat.dark(), 0.01), 0, 0, 0.135)); screw.position.y = Y; part('screw', screw, [0, 0, 1.6]);
    const W = 0.7, D = 1.5, mk = (z) => { const m = place(box(W, 0.035, D, mat.cream(), 0.01), W / 2, 0, z * (D / 2 + 0.004)); return m; };
    const front = group(mk(1)), rear = group(mk(-1)); const card = group(front, rear); card.position.y = Y; part('card', card, [1.4, 0, 0]);
    const push = arrow(0xffc21a), push2 = arrow(0xffc21a), hand = arrow(0x2f6fb5), hand2 = arrow(0x2f6fb5);
    push.rotation.z = Math.PI; hand2.rotation.z = Math.PI; [push, push2, hand, hand2].forEach((x) => part.extra(x));

    let t = 0;
    return {
      update(dt, s, rest) {
        t = rest ? 0.2 : (t + dt) % 3.4; const p = physics(s);
        a.size(s.handle); b.size(s.handle);
        const shut = ramp(t, 0.5, 1.7) - ramp(t, 2.5, 3.2), open = 0.36 * (1 - shut) + 0.0;
        a.rotation.z = open; b.rotation.z = -open;
        const wob = s.loose ? 0.17 : 0; a.position.z = 0.045 + wob; b.position.z = -0.045 - wob;
        const x = s.cut * CM; card.position.x = x;
        const halfGap = Math.sin(open) * x, done = clamp((0.17 - halfGap) / 0.17) * (t < 2.5 ? 1 : 0), after = t > 2.5 ? 1 - ramp(t, 3.0, 3.3) : done;
        if (p.cuts) { front.rotation.set(after * 0.5, 0, 0); rear.rotation.set(-after * 0.12, 0, 0); front.position.z = after * 0.1; }
        else { front.rotation.set(after * 0.95, 0, 0); rear.rotation.set(-after * 0.35, 0, 0); front.position.z = 0; }
        const len = clamp(0.32 + p.bladeN / 75, 0.36, 1.9) * (0.35 + 0.65 * shut), show = t < 2.6 && card.parent.position.lengthSq() < 0.01;
        [push, push2, hand, hand2].forEach((o) => (o.visible = show && shut > 0.04));
        push.setLength(len); push2.setLength(len); push.position.set(x + 0.1, Y + 0.34 + halfGap + len, 0.42); push2.position.set(x + 0.1, Y - 0.34 - halfGap - len, 0.42);
        const hx = -s.handle * CM - 0.28, hy = Math.sin(open) * -hx, h = 0.6; hand.setLength(h); hand2.setLength(h);
        hand2.position.set(hx, Y + hy + 0.95 + h, 0); hand.position.set(hx, Y - hy - 0.95 - h, 0);
      },
    };
  },
};
