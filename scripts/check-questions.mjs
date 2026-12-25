// Asks every test question and reports how many reach the right part, moved the right way.
// Usage: npm run check:questions
import { readFileSync } from 'node:fs';
import { env, BertTokenizer, AutoModel } from '@huggingface/transformers';
import { actions, numberIn } from '../src/ai/actions.js';
import { decideAsk } from '../src/ai/decide.js';
import { machines } from '../src/machines/index.js';

env.allowRemoteModels = false; env.localModelPath = 'public/models';
const read = (f) => JSON.parse(readFileSync(f)), file = process.argv[2] || 'scripts/ask-test.json';
const words = read('src/ai/ask-words.json'), open = (l) => l.map((b) => Float32Array.from(new Int8Array(Buffer.from(b, 'base64')), (x) => x / 256));
const tokenizer = new BertTokenizer(read('public/models/minilm/tokenizer.json'), read('public/models/minilm/tokenizer_config.json')), model = await AutoModel.from_pretrained('minilm', { dtype: 'q8' });
async function sentence(text) {
  const { last_hidden_state: h } = await model(tokenizer(text)), [, n, size] = h.dims, v = new Float32Array(size);
  for (let i = 0; i < n; i++) for (let j = 0; j < size; j++) v[j] += h.data[i * size + j];
  const d = Math.hypot(...v); return v.map((x) => x / d);
}
let right = 0, total = 0, refused = 0, off = 0;
for (const [id, questions] of Object.entries(read(file))) {
  const list = words[id].map((a) => ({ id: a.id, vectors: open(a.vectors) })), none = open(words.off);
  for (const [q, want] of questions) {
    const text = q.toLowerCase(), r = decideAsk(await sentence(/^what if/.test(text) ? text : `what if ${text}`), list, none), number = numberIn(q);
    const find = (x) => actions[id].find((a) => a.id === x), near = number && r.ranked.map((x) => ({ ...find(x.id), score: x.score })).find((a) => a.unit === number.unit && a.score > 0.3);
    const normal = (c) => machines[id].state[c], got = near ? { control: near.control, up: number.value > normal(near.control) } : r.id && { control: find(r.id).control, set: find(r.id).set };
    const goal = want && find(want), ok = !goal ? !got : !!got && got.control === goal.control && (near ? got.up === goal.set > normal(goal.control) : got.set === goal.set);
    if (goal) { total++; right += ok; } else { off++; refused += ok; }
    if (!ok) console.log(`miss  ${id}: "${q}" wanted ${want ?? 'no answer'}, got ${r.id ?? 'no answer'}`);
  }
}
console.log(`${right} of ${total} questions reached the right change. ${refused} of ${off} questions with no answer were turned down.`);
