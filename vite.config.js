import { defineConfig } from 'vite';
import { cpSync, mkdirSync } from 'node:fs';
// The plain CPU runtime is half the download of the GPU one and works in every browser.
const ort = 'node_modules/onnxruntime-web/dist/';
mkdirSync('public/ort', { recursive: true });
for (const f of ['ort-wasm-simd-threaded.wasm', 'ort-wasm-simd-threaded.mjs']) cpSync(ort + f, `public/ort/${f}`);
// These two headers let the AI use more than one processor core.
const headers = { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' };
export default defineConfig({
  appType: 'mpa',                                       // a missing file should be a 404, not the home page
  server: { headers }, preview: { headers },
  resolve: { alias: { 'onnxruntime-web/webgpu': 'onnxruntime-web/wasm' } },
  worker: { format: 'es' }, build: { target: 'es2022', chunkSizeWarningLimit: 1400, rollupOptions: { input: ['index.html', '404.html'] } },
  optimizeDeps: { exclude: ['@huggingface/transformers', 'onnxruntime-web'] },
});
