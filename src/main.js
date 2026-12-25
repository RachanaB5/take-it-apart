import './styles.css';
import { home, nav, foot } from './home.js';
import { bench } from './bench.js';
import { openScan } from './scan.js';
import { machines } from './machines/index.js';
import { $$, esc } from './ui.js';
import samples from './samples.json';

const root = document.getElementById('app'); let leave = () => {};
const go = (id) => { location.hash = `#/${id}`; };
const scan = () => openScan(go);
const pages = {
  privacy: ['Privacy', `<p class="body-3">Take It Apart has no accounts, no tracking and no server that receives your data.</p><h2 class="heading-6">Photos and camera</h2><p class="body-3">The camera only runs while the scan window is open. Each frame is read in memory by a model inside your browser, then thrown away.</p><h2 class="heading-6">Questions you type</h2><p class="body-3">They are read on your device by a second small model and are not saved.</p><h2 class="heading-6">What is stored</h2><p class="body-3">Your browser remembers whether you chose Simple or Deeper. The site is hosted by Vercel, which keeps standard web request logs.</p>`],
  terms: ['Terms', `<p class="body-3">Take It Apart is free to use for learning. It is a teaching model, so do not use its numbers to repair, build or test real equipment.</p><p class="body-3">Never change, block or remove any part of a real pressure cooker.</p><p class="body-3">The code is open source under the MIT licence. It comes with no warranty.</p>`],
  credits: ['Photo credits', `<p class="body-3">The sample photos come from Wikimedia Commons.</p><ul>${samples.map((s) => `<li class="body-3"><a class="link" href="${s.page}" target="_blank" rel="noopener">${esc(s.title)}</a> by ${esc(s.artist)}, ${esc(s.license)}</li>`).join('')}</ul>`],
};
function route() {
  leave(); leave = () => {}; const id = location.hash.replace(/^#\/?/, ''); scrollTo(0, 0);
  if (machines[id]) leave = bench(root, id, { scan });
  else if (!id || !location.hash.startsWith('#/')) leave = home(root, { scan });
  else { const [t, html] = pages[id] || ['This page is not on the bench', '<p class="body-3">The link may be old. All seven machines are on the home page.</p><p class="body-3"><a class="link" href="#/">Go to the home page</a></p>'];
    root.innerHTML = `${nav}<main id="main" class="wrap"><div class="page"><h1 class="heading-3">${t}</h1>${html}</div></main>${foot}`; document.title = `${t}: Take It Apart`; $$('[data-scan]', root).forEach((b) => (b.onclick = scan)); $$('[data-to]', root).forEach((a) => (a.onclick = (e) => { e.preventDefault(); location.hash = '#/'; })); }
}
addEventListener('hashchange', route); route();
