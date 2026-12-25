// The scan window: camera, upload, drop, or a sample photo. Pictures are read in memory and never uploaded.
import { $, $$, icon, esc } from './ui.js';
import { copy } from './copy.js';
import { machines } from './machines/index.js';
import { look, warm, onProgress } from './ai/index.js';
import samples from './samples.json';

export function openScan(go) {
  const d = document.createElement('dialog'); d.className = 'scan'; d.setAttribute('aria-labelledby', 'scan-t');
  d.innerHTML = `<div class="bar"><h2 class="heading-6" id="scan-t">Scan a thing</h2><button class="btn plain" type="button" data-x aria-label="Close">${icon('x')}</button></div>
    <div class="view"></div><div class="found" role="status" aria-live="polite"></div>
    <div class="samples"><p class="caption-1 soft">Nothing nearby? Try one of these photos.</p><ul>${samples.map((s) => `<li><button type="button" data-s="${s.file}" aria-label="Scan the sample photo of ${esc(s.alt)}"><img src="/samples/${s.file}" alt="" loading="lazy"></button></li>`).join('')}</ul></div>`;
  document.body.append(d); const view = $('.view', d), found = $('.found', d); let stream, live = false, run = 0, streak = { id: null, n: 0 }, ready = false;
  const say = (html) => { found.innerHTML = html; };
  const note = (t, s) => say(`<div><p class="body-1">${t}</p><p class="body-6 soft">${s}</p></div>`);
  const stop = () => { live = false; stream?.getTracks().forEach((t) => t.stop()); stream = null; };
  const idle = () => { stop(); view.innerHTML = `<div class="start"><p class="title-3">Fill the frame with one thing, like a lock, a pen or a pressure cooker.</p><div class="pick"><button class="btn white button-md" type="button" data-cam>${icon('camera')}Use camera</button><label class="btn white button-md">${icon('upload')}Upload a photo<input type="file" accept="image/*" class="up" style="position:absolute;opacity:0;width:1px;height:1px"></label></div></div>`;
    $('[data-cam]', d).onclick = camera; $('.up', d).onchange = (e) => e.target.files[0] && file(e.target.files[0]); };
  const off = onProgress((m) => { if (m.what === 'see' && !ready) note('Getting the scanner ready', `${Math.round(m.p)}% of 64 MB. This happens once, then your browser keeps it.`); });
  const start = async () => { if (ready) return true; note('Getting the scanner ready', 'This happens once.'); try { await warm('see'); ready = true; return true; } catch { note('The scanner did not load', 'Check your connection and try again, or pick a machine from the home page.'); return false; } };
  const result = (r) => {
    const id = r.id || r.maybe, name = id && copy[id], sure = !!r.id;
    if (!name) return note('I do not know this one yet', `It looks most like ${esc(r.guess)}. I know seven machines so far, and I would rather say so than guess.`);
    say(`<div><p class="body-1">${sure ? `This looks like ${name.it}` : `Is this ${name.it}?`}</p><p class="body-6 soft num">${Math.round(r.p * 100)}% sure${sure ? '' : ', so please check'}. Worked out on your device in ${Math.round(r.ms)} ms</p><div class="meter"><i style="transform:scaleX(${r.p.toFixed(3)})"></i></div></div><button class="btn main button-md" type="button" data-open>${sure ? 'Take it apart' : 'Yes, open it'}</button>`);
    $('[data-open]', d).onclick = () => { d.close(); go(id); };
  };
  const still = async (img) => { const me = ++run; stop(); view.replaceChildren(img); if (!(await start()) || me !== run) return; note('Looking at the photo', 'Comparing it with seven machines and many other things.'); try { const r = await look(img); if (me === run) result(r); } catch { note('That photo could not be read', 'Try another photo, such as a JPG or PNG.'); } };
  const file = (f) => { if (!f.type.startsWith('image/')) return note('That is not a photo', 'Choose a picture, such as a JPG or PNG.'); const img = new Image(); img.alt = 'Your photo'; img.onload = () => still(img); img.onerror = () => note('That photo could not be opened', 'Save it as a JPG or PNG and try again.'); img.src = URL.createObjectURL(f); };
  async function camera() {
    const me = ++run;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } }); }
    catch (e) { return note(e.name === 'NotAllowedError' ? 'The camera is blocked' : 'No camera was found', 'Allow it in your browser settings, upload a photo, or try a sample below.'); }
    if (!d.open || me !== run) return stop();
    const v = document.createElement('video'); v.playsInline = v.muted = true; v.srcObject = stream; view.replaceChildren(v); await v.play(); live = true;
    if (!(await start())) return; note('Looking', 'Hold one thing steady in the frame.');
    while (live && me === run) {                       // two looks in a row must agree before it speaks
      try { const r = await look(v); if (!live || me !== run) break; const now = r.id || r.maybe; streak = now === streak.id ? { id: now, n: streak.n + 1 } : { id: now, n: 1 }; if (streak.n === 2 || (streak.n > 2 && streak.n % 4 === 0)) result(r); } catch { /* the next frame may be fine */ }
      await new Promise((ok) => setTimeout(ok, 350));
    }
  }
  $('[data-x]', d).onclick = () => d.close();
  d.onclick = (e) => { if (e.target === d) d.close(); };
  $$('[data-s]', d).forEach((b) => (b.onclick = () => { const img = new Image(); img.alt = $('img', b).closest('button').getAttribute('aria-label').replace('Scan the sample photo of ', 'Sample photo of '); img.onload = () => still(img); img.src = `/samples/${b.dataset.s}`; }));
  view.ondragover = (e) => { e.preventDefault(); view.classList.add('drop'); }; view.ondragleave = () => view.classList.remove('drop');
  view.ondrop = (e) => { e.preventDefault(); view.classList.remove('drop'); if (e.dataTransfer.files[0]) file(e.dataTransfer.files[0]); };
  d.addEventListener('close', () => { run++; stop(); off(); d.remove(); });
  idle(); note('Your photo stays here', `The scanner runs on this device. It knows ${Object.keys(machines).length} machines.`); d.showModal(); warm('see').then(() => (ready = true)).catch(() => {});
}
