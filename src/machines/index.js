import clock from './clock.js';
import bike from './bike.js';
import lock from './lock.js';
import cooker from './cooker.js';
import pen from './pen.js';
import zip from './zip.js';
import scissors from './scissors.js';

export const machines = { clock, bike, lock, cooker, pen, zip, scissors };

/** One machine a day, on a seven day loop. The clock lands on 25 December, the day Huygens made his in 1656. */
const ORDER = ['clock', 'bike', 'cooker', 'lock', 'pen', 'zip', 'scissors'];
const START = Date.UTC(2026, 11, 25);
export function machineOf(date) {
  const day = Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - START) / 864e5);
  return ORDER[((day % 7) + 7) % 7];
}
export function week(from = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    return { id: machineOf(d), day: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en', { weekday: 'long' }) };
  });
}
