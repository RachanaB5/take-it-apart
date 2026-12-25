// Small helpers for building the page.
import camera from '@phosphor-icons/core/regular/camera.svg?raw';
import upload from '@phosphor-icons/core/regular/upload-simple.svg?raw';
import pause from '@phosphor-icons/core/regular/pause.svg?raw';
import play from '@phosphor-icons/core/regular/play.svg?raw';
import x from '@phosphor-icons/core/regular/x.svg?raw';
import back from '@phosphor-icons/core/regular/arrow-left.svg?raw';
import reset from '@phosphor-icons/core/regular/arrow-counter-clockwise.svg?raw';
import apart from '@phosphor-icons/core/regular/arrows-out-line-vertical.svg?raw';
import together from '@phosphor-icons/core/regular/arrows-in-line-vertical.svg?raw';
import down from '@phosphor-icons/core/regular/caret-down.svg?raw';
const set = { down, camera, upload, pause, play, x, back, reset, apart, together };
export const icon = (n) => set[n].replace('<svg', '<svg class="i" aria-hidden="true"');
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const $ = (q, el = document) => el.querySelector(q);
export const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const decimals = (step) => (String(step).split('.')[1] || '').length;
export const show = (c, v) => c.type === 'toggle' ? (v ? c.on : c.off) : c.type === 'choice' ? v : c.unit === '%' ? `${v}%` : `${Number(v).toFixed(v % 1 ? decimals(c.step) : 0)} ${v === 1 && /s$/.test(c.unit) ? c.unit.slice(0, -1) : v === 1 && c.unit === 'teeth' ? 'tooth' : c.unit}`;

/** One control: a slider, an on and off switch, or a short list of choices. */
export function control(c, value, onInput) {
  const el = document.createElement('div'); el.className = 'ctl'; el.dataset.id = c.id; const name = `c-${c.id}`;
  if (c.type === 'range') {
    el.innerHTML = `<div class="row title-4"><label for="${name}">${c.label}</label><span class="val num"></span></div><input id="${name}" type="range" min="${c.min}" max="${c.max}" step="${c.step}">`;
    const i = $('input', el); el.put = (v) => { i.value = v; i.style.setProperty('--p', `${((v - c.min) / (c.max - c.min)) * 100}%`); $('.val', el).textContent = show(c, v); i.setAttribute('aria-valuetext', show(c, v)); };
    i.oninput = () => { const v = Number(i.value); el.put(v); onInput(v); };
  } else {
    const opts = c.type === 'toggle' ? [[true, c.on], [false, c.off]] : c.options.map((o) => [o, o]);
    el.innerHTML = `<div class="row title-4" id="${name}">${c.label}</div><div class="seg wide caption-1" role="radiogroup" aria-labelledby="${name}">${opts.map(([, t]) => `<button type="button" role="radio">${t}</button>`).join('')}</div>`;
    const bs = $$('button', el); el.put = (v) => bs.forEach((b, i) => { const on = opts[i][0] === v; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    bs.forEach((b, i) => { b.onclick = () => { el.put(opts[i][0]); onInput(opts[i][0]); }; b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = bs[(i + d + bs.length) % bs.length]; n.focus(); n.click(); }; });
  }
  el.put(value); return el;
}
