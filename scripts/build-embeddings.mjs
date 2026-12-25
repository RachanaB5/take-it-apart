// Turns the written descriptions and example questions into vectors once, so the browser never has to.
// Usage: node scripts/build-embeddings.mjs <folder that holds clipfull/ and minilm/>
import { writeFileSync } from 'node:fs';
import { env, AutoTokenizer, CLIPTextModelWithProjection, pipeline } from '@huggingface/transformers';
import { known, other } from './classes.mjs';
import { actions, off, examples } from '../src/ai/actions.js';
env.allowRemoteModels = false; env.localModelPath = process.argv[2];
const round = (v) => Array.from(v, (x) => Math.round(x * 1e3) / 1e3);
const unit = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };

const tok = await AutoTokenizer.from_pretrained('clipfull'), model = await CLIPTextModelWithProjection.from_pretrained('clipfull', { dtype: 'q8' });
const embed = async (texts) => { const { text_embeds } = await model(tok(texts, { padding: 'max_length', max_length: 77, truncation: true })); return text_embeds.tolist().map(unit); };
const vision = { known: {}, other: [], names: other };
for (const [id, lines] of Object.entries(known)) vision.known[id] = (await embed(lines.map((l) => `a photo of ${l}`))).map(round);
vision.other = (await embed(other.map((l) => `a photo of ${l}`))).map(round);
writeFileSync('src/ai/vision-words.json', JSON.stringify(vision));

// Sentence vectors are stored as one byte per number, which is plenty for comparing and keeps the file small.
const say = await pipeline('feature-extraction', 'minilm', { dtype: 'q8' });
const vectors = async (lines) => { const o = await say(lines.map((s) => `what if ${s}`), { pooling: 'mean', normalize: true }); return o.tolist().map((v) => Buffer.from(Int8Array.from(v, (x) => Math.max(-127, Math.min(127, Math.round(x * 256))))).toString('base64')); };
const ask = { off: await vectors(off) };
for (const [id, list] of Object.entries(actions)) { ask[id] = []; for (const a of list) ask[id].push({ id: a.id, vectors: await vectors(examples(a)) }); }
writeFileSync('src/ai/ask-words.json', JSON.stringify(ask));
console.log('vision', Object.keys(vision.known).length, 'machines and', vision.other.length, 'other things. questions', Object.values(actions).flat().length, 'actions,', Object.values(actions).flat().flatMap(examples).length, 'example sentences');
