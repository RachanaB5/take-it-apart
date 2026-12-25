import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/physics.js';
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`);

test('bike: 44 by 18 at 60 turns a minute is about 18.5 km/h', () => near(P.bike().kmh, 18.5, 0.1));
test('bike: fewer rear teeth is faster but harder to push', () => {
  assert.ok(P.bike({ rear: 11 }).kmh > P.bike().kmh);
  assert.ok(P.bike({ rear: 11 }).pushN > P.bike().pushN);
});
test('bike: no chain, no speed', () => assert.equal(P.bike({ chain: false }).kmh, 0));
test('lock: five pins with six depths make 7,776 keys', () => assert.equal(P.lock().keys, 7776));
test('lock: a notch 0.5 mm wrong stops it, 0.05 mm does not', () => {
  assert.equal(P.lock({ error: 0.5 }).turns, false);
  assert.equal(P.lock({ error: 0.05 }).turns, true);
});
test('pen: no spring means no return', () => assert.equal(P.pen({ spring: 0 }).returns, false));
test('pen: double spring doubles the thumb force', () => near(P.pen({ spring: 200 }).thumbN, 2 * P.pen().thumbN, 1e-9));
test('water boils at 100 C at sea level and about 121 C at 1 bar above it', () => {
  near(P.boilingPoint(1.01325), 100, 0.3);
  near(P.boilingPoint(2.01325), 121, 0.7);
});
test('cooker: no seal cooks like an open pot', () => {
  const r = P.cooker({ seal: false });
  near(r.temp, 100, 0.3);
  assert.ok(r.minutes > 35 && r.minutes < 50);
});
test('cooker: a blocked vent opens the safety plug', () => assert.equal(P.cooker({ blocked: true }).safety, true));
test('clock: 99.4 cm on Earth swings once every 2 seconds', () => near(P.clock().period, 2, 0.002));
test('clock: four times the length halves the speed', () => near(P.clock({ length: 397.6 }).rate, P.clock().rate / 2, 1e-9));
test('clock: a heavier bob changes nothing', () => assert.equal(P.clock({ mass: 5 }).period, P.clock({ mass: 1 }).period));
test('clock: on the Moon an hour reads as about 24 minutes', () => near(P.clock({ place: 'Moon' }).shownPerHour, 24.4, 0.2));
test('zip: a worn slider stops the teeth from locking', () => {
  assert.equal(P.zip().locks, true);
  assert.equal(P.zip({ gap: 115 }).locks, false);
});
test('scissors: cutting twice as close doubles the force', () => near(P.scissors({ cut: 2 }).bladeN, 2 * P.scissors({ cut: 4 }).bladeN, 1e-9));
