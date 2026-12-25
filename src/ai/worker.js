// Both models run here, on the visitor's own device. Nothing is sent anywhere.
import { env, CLIPVisionModelWithProjection, Tensor, BertTokenizer, AutoModel } from '@huggingface/transformers';
import { decidePhoto, decideAsk } from './decide.js';

const base = new URL('/', self.location.origin).href;
env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = `${base}models/`;
env.backends.onnx.wasm.wasmPaths = `${base}ort/`; env.backends.onnx.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
// Hosts that compress files leave out their size, so the percentage is worked out from the sizes we already know.
const bytes = { see: 63642858, ask: 22972370 };
const progress = (what) => (e) => { if (e.status === 'progress' && /onnx/.test(e.file)) self.postMessage({ type: 'progress', what, p: Math.min(100, (e.loaded / bytes[what]) * 100) }); };

const MEAN = [0.48145466, 0.4578275, 0.40821073], STD = [0.26862954, 0.26130258, 0.27577711], SIDE = 224;
function toTensor(rgba) {
  const n = SIDE * SIDE, out = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) out[c * n + i] = (rgba[i * 4 + c] / 255 - MEAN[c]) / STD[c];
  return new Tensor('float32', out, [1, 3, SIDE, SIDE]);
}

let eye, ear;
const file = async (name) => { const r = await fetch(`${env.localModelPath}minilm/${name}`); if (!r.ok) throw new Error(`Could not load ${name}`); return r.json(); };
const tokens = async () => new BertTokenizer(...await Promise.all([file('tokenizer.json'), file('tokenizer_config.json')]));
const see = () => (eye ??= (async () => {
  const [words, model] = await Promise.all([import('./vision-words.json'), CLIPVisionModelWithProjection.from_pretrained('clip', { dtype: 'q4', device: 'wasm', progress_callback: progress('see') })]);
  return { words: words.default, model };
})());
const listen = () => (ear ??= (async () => {
  const [words, tokenizer, model] = await Promise.all([import('./ask-words.json'), tokens(), AutoModel.from_pretrained('minilm', { dtype: 'q8', device: 'wasm', progress_callback: progress('ask') })]);
  const open = (list) => list.map((b) => Float32Array.from(new Int8Array(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)).buffer), (x) => x / 256));
  const { off, ...rest } = words.default;
  return { words: Object.fromEntries(Object.entries(rest).map(([id, list]) => [id, list.map((a) => ({ id: a.id, vectors: open(a.vectors) }))])), off: open(off), tokenizer, model };
})());

/** One vector for a whole sentence: the average of its word vectors, scaled to length 1. */
async function sentence({ tokenizer, model }, text) {
  const { last_hidden_state: h } = await model(tokenizer(text)); const [, words, size] = h.dims, out = new Float32Array(size);
  for (let i = 0; i < words; i++) for (let j = 0; j < size; j++) out[j] += h.data[i * size + j];
  const n = Math.hypot(...out); return out.map((x) => x / n);
}

self.onmessage = async ({ data: { id, type, ...d } }) => {
  try {
    let out = true;
    if (type === 'warm') await (d.what === 'see' ? see() : listen());
    if (type === 'see') {
      const { words, model } = await see(); const t = performance.now(), sum = new Float32Array(512);
      for (const view of d.views) {                    // the middle of the photo, then the whole photo
        const { image_embeds } = await model({ pixel_values: toTensor(view) }); const v = image_embeds.data, n = Math.hypot(...v); for (let i = 0; i < 512; i++) sum[i] += v[i] / n;
      }
      out = { ...decidePhoto(sum, words), ms: performance.now() - t };
    }
    if (type === 'ask') {
      const ears = await listen(); const t = performance.now();
      const text = d.text.trim().toLowerCase().replace(/[?.!]+$/, ''); const v = await sentence(ears, /^what if/.test(text) ? text : `what if ${text}`);
      out = { ...decideAsk(v, ears.words[d.machine], ears.off), ms: performance.now() - t };
    }
    self.postMessage({ id, out });
  } catch (e) { if (type !== 'ask') eye = undefined; else ear = undefined; self.postMessage({ id, error: String(e.message || e) }); }
};
