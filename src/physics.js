// Every number the app shows comes from here. No AI is involved in this file.
// Pure functions only, so each one can be checked in tests/physics.test.js.

const G = 9.81;

/** Bicycle. Teeth in front divided by teeth at the back gives wheel turns per pedal turn. */
export function bike({ front = 44, rear = 18, chain = true } = {}) {
  const WHEEL_M = 2.1;      // rolling circumference of a 700C wheel with a road tyre
  const CADENCE = 60;       // pedal turns each minute
  const ROAD_N = 27.5;      // 80 kg rider plus bike on a 3% hill, with rolling drag
  const WHEEL_R = WHEEL_M / (2 * Math.PI);
  const CRANK = 0.17;
  const ratio = chain ? front / rear : 0;
  return {
    ratio,
    kmh: (ratio * WHEEL_M * CADENCE * 60) / 1000,
    pushN: (ROAD_N * WHEEL_R * ratio) / CRANK,
  };
}

/** Pin tumbler lock. It turns only if every pin pair splits at the edge of the plug. */
export function lock({ pins = 5, error = 0 } = {}) {
  const DEPTHS = 6;          // cut depths a typical house key can have
  const TOLERANCE_MM = 0.1;  // slack that a real lock forgives
  return { turns: Math.abs(error) <= TOLERANCE_MM, keys: DEPTHS ** pins, errorMm: error };
}

/** Click pen. Hooke's law on the spring that pushes the refill back. */
export function pen({ spring = 100, notch = true } = {}) {
  const K = 0.5, PRELOAD = 3, TRAVEL = 6, FRICTION = 0.4; // N per mm, mm, mm, N
  const k = (K * spring) / 100;
  const returnN = k * PRELOAD;
  return {
    thumbN: k * (PRELOAD + TRAVEL),
    returns: returnN > FRICTION,
    stays: notch,
  };
}

/** Boiling point of water from absolute pressure in bar (Antoine equation, 99 to 374 C). */
export function boilingPoint(bar) {
  const mmHg = bar * 750.062;
  return 1810.94 / (8.14019 - Math.log10(mmHg)) - 244.485;
}

/** Pressure cooker. The weight on the vent sets the pressure, and pressure sets the boil. */
export function cooker({ weight = 100, seal = true, blocked = false } = {}) {
  const ATM = 1.01325;
  const SAFETY_BAR = 2;      // where the safety plug lets go in this model
  let gauge = seal ? weight / 100 : 0;
  let safety = false;
  if (seal && blocked) { gauge = SAFETY_BAR; safety = true; }
  const temp = boilingPoint(ATM + gauge);
  const normal = boilingPoint(ATM + 1);
  // Rule of thumb: cooking roughly doubles in speed for every 10 C.
  return { gauge, temp, safety, minutes: 10 * 2 ** ((normal - temp) / 10) };
}

export const GRAVITY = { Moon: 1.62, Mars: 3.71, Earth: G, Jupiter: 24.79 };

/** Pendulum clock whose gears expect one swing out and back every 2 seconds. */
export function clock({ length = 99.4, mass = 1, place = 'Earth' } = {}) {
  const period = 2 * Math.PI * Math.sqrt(length / 100 / GRAVITY[place]);
  const rate = 2 / period;
  return { period, rate, shownPerHour: 60 * rate, driftPerDay: (rate - 1) * 1440, mass };
}

/** Zip. Teeth lock only if the slider squeezes the hooks deep enough into each other. */
export function zip({ gap = 100, missing = 0, wedge = true } = {}) {
  const HOOK_MM = 0.6, CHANNEL_MM = 4;       // hook depth, and slider channel width when new
  const overlap = Math.max(0, HOOK_MM - (CHANNEL_MM * (gap - 100)) / 100);
  const grip = overlap / HOOK_MM;
  return { grip, locks: grip > 0.35, opens: wedge, splitsAtGap: missing > 1, missing };
}

/** Scissors. Two levers sharing one pivot. */
export function scissors({ cut = 4, handle = 8, loose = false } = {}) {
  const HAND_N = 20;
  const gain = handle / cut;
  return { gain, bladeN: HAND_N * gain, cuts: !loose };
}
