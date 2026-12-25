// The workbench: one machine, its what if question, its controls and the answer.
import { Stage } from './stage.js';
import { machines } from './machines/index.js';
import { copy } from './copy.js';
import { $, $$, icon, esc, control, show } from './ui.js';
import { ask, warm } from './ai/index.js';

let level = localStorage.getItem('level') || 'simple';
export function answerHTML(id, state) {
  const m = machines[id], r = copy[id].result(m.physics(state), m.physics(m.state), state);
  const changed = Object.keys(m.state).some((k) => state[k] !== m.state[k]);
  return { r, html: `<p class="caption-1 soft">${r.label}</p><p class="big num"><span class="heading-4">${r.value}</span><span class="title-3">${r.unit}</span>${changed ? `<span class="was caption-2 soft">Normally ${r.normal}</span>` : ''}</p><p class="say body-1">${r.say}</p><p class="why body-6">${r.why[level]}</p>` };
}
export function bench(root, id, { scan }) {
  const m = machines[id], c = copy[id]; const partOf = Object.fromEntries(Object.entries(c.parts).map(([k, v]) => [k, v[0]]));
  root.innerHTML = `<main id="main" class="bench"><section class="stage" aria-label="3D model of ${c.it}. Drag to turn it.">
      <a class="btn white button-sm homelink" href="#/">${icon('back')}All machines</a>
      <div class="tools"><button class="btn white icon" type="button" data-play></button><button class="btn white button-sm" type="button" data-apart></button></div>
      <div class="answer" role="status" aria-live="polite"></div></section>
    <div class="panel"><div class="top"><h1 class="heading-4">${c.name}</h1><div class="seg caption-1" role="group" aria-label="How much detail"><button type="button" data-l="simple">Simple</button><button type="button" data-l="deeper">Deeper</button></div></div>
      <div class="how"></div>
      <div class="askbox"><h2 class="heading-6">What if…</h2><form><label class="skip" for="q">Ask what would happen if you changed something</label><input id="q" name="q" autocomplete="off" maxlength="120" placeholder="${c.ask[0].replace(/^What if |\?$/g, '')}"><button class="btn main button-md" type="submit">Try it</button></form>
        <p class="heard body-6 soft" role="status" aria-live="polite"></p><div class="ideas body-6">${c.ask.map((q) => `<button type="button">${q}</button>`).join('')}</div></div>
      <div class="controls"></div><div><button class="btn plain button-sm" type="button" data-reset disabled>${icon('reset')}Put it back to normal</button></div>
      <div class="fact"><h2 class="body-4">Worth knowing</h2><p class="body-6">${c.fact.text}</p><p class="caption-4 soft"><a class="link" href="${c.fact.url}" target="_blank" rel="noopener">${c.fact.source}</a></p></div>
      <button class="btn plain button-md" type="button" data-scan>${icon('camera')}Scan something else</button></div></main>`;
  const how = $('.how', root), heard = $('.heard', root), answer = $('.answer', root), resetB = $('[data-reset]', root), holder = $('.controls', root); let picked = null; const hint = 'Ask in your own words, or pick one of these.'; heard.textContent = hint;
  const stage = new Stage($('.stage', root), { onPick: (p) => { picked = p && c.parts[p] ? p : null; drawHow(); }, zoom: matchMedia('(min-width: 801px)').matches });
  const drawHow = () => { how.innerHTML = picked ? `<h2 class="title-3">${c.parts[picked][0]}</h2><p class="body-3">${c.parts[picked][level === 'simple' ? 1 : 2]}</p><button type="button" class="link body-6" data-whole>Show how the whole thing works</button>` : `<p class="body-3">${c.how[level]}</p>`; $('[data-whole]', how)?.addEventListener('click', () => stage.pick(null)); };
  const els = m.controls.map((k) => { const el = control(k, m.state[k.id], (v) => change(k, v)); holder.append(el); return el; });
  const drawAnswer = () => { const { r, html } = answerHTML(id, stage.state); answer.dataset.tone = r.tone; answer.innerHTML = html; let any = false; els.forEach((el, i) => { const k = m.controls[i], ch = stage.state[k.id] !== m.state[k.id]; any ||= ch; el.classList.toggle('changed', ch); el.put(stage.state[k.id]); }); resetB.disabled = !any; };
  const change = (k, v) => { stage.set({ [k.id]: v }, k.part); if (stage.openTo) apart(false); drawAnswer(); };
  const drawLevel = () => { $$('[data-l]', root).forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === level)); drawHow(); drawAnswer(); };
  const apart = (on) => { stage.explode(on); const b = $('[data-apart]', root); b.innerHTML = on ? `${icon('together')}Put it together` : `${icon('apart')}Take it apart`; };
  const playing = (on) => { stage.playing = on; const b = $('[data-play]', root); b.innerHTML = icon(on ? 'pause' : 'play'); b.setAttribute('aria-label', on ? 'Pause the motion' : 'Play the motion'); };
  const reset = () => { stage.set({ ...m.state }); heard.textContent = hint; $('#q', root).value = ''; drawAnswer(); };
  const tryIt = async (q) => {
    if (!q.trim()) { heard.textContent = 'Type a change first, or pick one of the questions below.'; return; }
    heard.textContent = 'Working out which part you mean.'; let r; try { r = await ask(q, { id, controls: m.controls }); } catch { heard.textContent = 'The question reader did not load. The controls below still work.'; return; }
    if (!r) { heard.textContent = `I cannot test that on this machine. I can change ${m.controls.map((k) => k.label.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' or $1')}.`; return; }
    stage.set({ ...m.state }); change(r.control, r.value);
    heard.innerHTML = `Changed <b>${r.control.label.toLowerCase()}</b> to <b>${show(r.control, r.value)}</b>.${r.asked != null && r.asked !== r.value ? ` ${esc(r.asked)} is outside what this model can show.` : ''}`;
    if (matchMedia('(max-width: 800px)').matches) scrollTo({ top: 0, behavior: 'smooth' });
  };
  $('form', root).onsubmit = (e) => { e.preventDefault(); tryIt($('#q', root).value); };
  $('#q', root).onfocus = () => warm('ask').catch(() => {});
  $$('.ideas button', root).forEach((b) => (b.onclick = () => { $('#q', root).value = b.textContent; tryIt(b.textContent); }));
  $$('[data-l]', root).forEach((b) => (b.onclick = () => { level = b.dataset.l; localStorage.setItem('level', level); drawLevel(); }));
  $('[data-apart]', root).onclick = () => apart(!stage.openTo); $('[data-play]', root).onclick = () => playing(!stage.playing); resetB.onclick = reset; $('[data-scan]', root).onclick = scan;
  const fit = () => { const w = innerWidth > 800; stage.shift = w ? [0, 54] : [0, 40]; stage.fit = w ? 1.06 : 0.94; }; fit();
  stage.load(id).names(partOf); playing(stage.playing); apart(false); drawLevel(); document.title = `${c.name}: take it apart`;
  window.__stage = stage; return () => stage.dispose();
}
