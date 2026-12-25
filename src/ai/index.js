import { actions, numberIn } from './actions.js';

let worker, next = 0; const waiting = new Map(), watchers = new Set();
const call = (type, data = {}, transfer = []) => new Promise((ok, no) => {
  if (!worker) {
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data: m }) => { if (m.type === 'progress') return watchers.forEach((w) => w(m)); const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.no(new Error(m.error)) : w.ok(m.out); };
    worker.onerror = (e) => { waiting.forEach((w) => w.no(new Error(e.message || 'The AI could not start'))); waiting.clear(); worker = null; };
  }
  const id = ++next; waiting.set(id, { ok, no }); worker.postMessage({ id, type, ...data }, transfer);
});
export const onProgress = (fn) => { watchers.add(fn); return () => watchers.delete(fn); };
export const warm = (what) => call('warm', { what });

const SIDE = 224, canvas = document.createElement('canvas'), small = document.createElement('canvas');
/** Takes a video, image or bitmap. Keeps two tiny copies, which stay in memory on this device. */
export function look(source) {
  const w = source.videoWidth || source.naturalWidth || source.width, h = source.videoHeight || source.naturalHeight || source.height;
  // Halve big photos step by step first, so fine lines such as spokes and teeth survive the shrink.
  let from = source, fw = w, fh = h; const k = Math.min(1, 640 / Math.min(w, h));
  if (k < 1) { small.width = Math.round(w * k); small.height = Math.round(h * k); const s = small.getContext('2d'); s.imageSmoothingQuality = 'high'; s.drawImage(source, 0, 0, small.width, small.height); from = small; fw = small.width; fh = small.height; }
  canvas.width = canvas.height = SIDE; const g = canvas.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
  const views = [Math.min(fw, fh), Math.max(fw, fh)].map((side, whole) => {
    if (whole) { g.drawImage(from, 0, 0, 1, 1); const [r, gg, b] = g.getImageData(0, 0, 1, 1).data; g.fillStyle = `rgb(${r},${gg},${b})`; g.fillRect(0, 0, SIDE, SIDE); }
    const z = SIDE / side; g.drawImage(from, (SIDE - fw * z) / 2, (SIDE - fh * z) / 2, fw * z, fh * z); return g.getImageData(0, 0, SIDE, SIDE).data;
  });
  return call('see', { views }, views.map((v) => v.buffer));
}

/** Turns a typed question into one change to one part, or null when it does not fit. */
export async function ask(text, machine) {
  const r = await call('ask', { text, machine: machine.id }), list = actions[machine.id], number = numberIn(text);
  const find = (id) => list.find((a) => a.id === id);
  if (number) {
    const near = r.ranked.map((x) => ({ ...find(x.id), score: x.score })).find((a) => a.unit === number.unit);
    if (near && near.score > 0.3) { const c = machine.controls.find((x) => x.id === near.control); return { control: c, value: Math.min(c.max, Math.max(c.min, number.value)), asked: number.value, score: near.score }; }
  }
  if (!r.id) return null; const a = find(r.id); return { control: machine.controls.find((c) => c.id === a.control), value: a.set, score: r.score };
}
