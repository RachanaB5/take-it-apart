import { Stage } from './stage.js';
import { machines, week } from './machines/index.js';
import { copy } from './copy.js';
import { $, $$, icon, control } from './ui.js';
import results from './results.json';

const REPO = 'https://github.com/RachanaB5/take-it-apart';
export const nav = `<header class="nav"><a class="brand body-4" href="#/"><img src="/favicon.svg" alt="" width="24" height="24">Take It Apart</a><nav class="title-4" aria-label="Main"><a href="#week" data-to="week">One a day</a><a href="#ai" data-to="ai">How the AI works</a><a href="#questions" data-to="questions">Questions</a></nav><button class="btn main button-sm" type="button" data-scan>${icon('camera')}Scan a thing</button></header>`;
export const foot = `<footer><div class="wrap body-6 soft"><p>Made by Rachana for Slay Hacks 2026</p><ul><li><a class="link" href="#/privacy">Privacy</a></li><li><a class="link" href="#/terms">Terms</a></li><li><a class="link" href="#/credits">Photo credits</a></li><li><a class="link" href="${REPO}" target="_blank" rel="noopener">Source code</a></li></ul></div></footer>`;
const { photo: P, ask: A } = results;
const faq = [
  ['Do my photos leave my device?', 'No. The scanner is a model that downloads to your browser and runs there. There is no server that receives pictures, and no account.'],
  ['Which things can it scan?', 'Seven for now: a pendulum clock, a bicycle, a lock, a pressure cooker, a click pen, a zip and a pair of scissors. For anything else it says it does not know.'],
  ['Can the AI make up an answer?', 'It never writes one. The AI only recognises the photo and works out which part your question is about. Every number comes from a physics formula, and every explanation was written and checked by hand.'],
  ['Is the physics exact?', 'It is a careful simplification. The clock, the gears and the boiling point follow standard formulas. Spring stiffness and hand force use typical values, and the Deeper view says so.'],
  ['Does it work on a phone?', 'Yes. Open this page on your phone, allow the camera and point it at something on your table.'],
  ['Does it cost anything?', 'No. There is no paid service behind it, so it can stay free for a school with one shared phone.'],
];
export function home(root, { scan }) {
  const days = week(), today = days[0].id, m = machines[today], c = copy[today], k = m.controls[0];
  root.innerHTML = `${nav}<main id="main"><section class="hero wrap"><div><h1 class="heading-1">Point at a thing<br>See why it works</h1>
      <p class="sub title-2 soft">Scan a lock, a pen or a pressure cooker. It opens up in 3D. Then change a part and see what happens.</p>
      <div class="go"><button class="btn main big button-md" type="button" data-scan>${icon('camera')}Scan a thing</button><a class="link body-3" href="#/${today}">Open the ${c.name.toLowerCase()}</a></div>
      <p class="note body-6 soft">Free, with no sign up. Your photos never leave this device.</p></div>
      <div class="stage" aria-label="3D model of ${c.it}. Drag to turn it."><p class="today title-4">Today: ${c.name.toLowerCase()}</p><div class="try"><div class="slot"></div><div class="read" role="status" aria-live="polite"></div></div></div></section>
    <section class="band wrap" id="week"><div class="head"><h2 class="heading-3">One machine a day</h2><p class="body-3 soft">A new one is on the bench each morning. You can open any of them now.</p></div>
      <ul class="week">${days.map((d) => `<li><a href="#/${d.id}"><img src="/covers/${d.id}.webp" alt="" width="320" height="400" loading="lazy"><span class="day caption-2 soft">${d.day}</span><span class="nm title-3">${copy[d.id].name}</span></a></li>`).join('')}</ul></section>
    <section class="band tag"><p class="wrap heading-2">Most things at home work because of one clever trick. Break the trick once and you will never forget it.</p></section>
    <section class="band wrap" id="ai"><div class="steps"><div class="head"><h2 class="heading-3">The AI looks and listens. Physics answers.</h2><p class="body-3 soft">Chatbots can explain a machine and still get it wrong. Here the AI is never asked for an answer, so it has nothing to make up.</p></div>
      <dl><div><dt class="title-3">It looks</dt><dd class="body-3">A small vision model compares your photo with seven machines and 93 other things. On ${P.n} test photos it had never seen, it named ${P.found} of ${P.machines} machines and asked “Is this…?” with the right answer for ${P.asked} more. It mistook ${P.false} of ${P.others} other things for a machine.</dd></div>
      <div><dt class="title-3">It listens</dt><dd class="body-3">Type a question in your own words. A language model finds the part you mean. It picked the right change for ${A.right} of ${A.n} test questions, and turned down ${A.refused} of ${A.off} that no part could answer.</dd></div>
      <div><dt class="title-3">Physics answers</dt><dd class="body-3">The change goes into a real formula, such as the swing time of a pendulum or the boiling point of water under pressure. The 3D model moves by the same numbers.</dd></div></dl></div></section>
    <section class="band wrap faq" id="questions"><h2 class="heading-3">Before you scan</h2><div style="margin-top:24px">${faq.map(([q, a]) => `<details><summary class="title-3">${q}${icon('down')}</summary><p class="body-3 soft">${a}</p></details>`).join('')}</div></section>
    <section class="wrap end"><h2 class="heading-3">What is on your table right now?</h2><button class="btn main big button-md" type="button" data-scan>${icon('camera')}Scan a thing</button></section></main>${foot}`;
  const stage = new Stage($('.stage', root)); const read = $('.read', root);
  const draw = () => { const r = c.result(m.physics(stage.state), m.physics(m.state), stage.state); read.innerHTML = `<p class="caption-2 soft">${r.label}</p><p class="num"><span class="heading-5">${r.value}</span> <span class="title-4">${r.unit}</span></p>`; };
  stage.shift = [0, 48]; stage.fit = innerWidth < 560 ? 0.78 : innerWidth <= 800 ? 1.3 : 1; stage.load(today); $('.slot', root).append(control({ ...k, label: `What if? ${k.label}` }, m.state[k.id], (v) => { stage.set({ [k.id]: v }, k.part); draw(); })); draw();
  $$('[data-scan]', root).forEach((b) => (b.onclick = scan));
  $$('[data-to]', root).forEach((a) => (a.onclick = (e) => { e.preventDefault(); document.getElementById(a.dataset.to).scrollIntoView(); }));
  const p = $('.tag p', root), words = p.textContent.split(' '); p.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' '); const ws = $$('.w', p); let queued = false;
  const paint = () => { queued = false; const b = p.getBoundingClientRect(), from = innerHeight * 0.85, t = (from - b.top) / (innerHeight * 0.42 + b.height * 0.5); ws.forEach((w, i) => w.classList.toggle('on', t * ws.length > i)); };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } }; addEventListener('scroll', onScroll, { passive: true }); paint();
  document.title = 'Take It Apart: scan a thing and see why it works'; window.__stage = stage; return () => { removeEventListener('scroll', onScroll); stage.dispose(); };
}
