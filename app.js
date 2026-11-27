import { makeText, drillText, createSession, press, stats, weakKeys } from './src/typing.js';

const $ = (id) => document.getElementById(id), esc = (c) => (c === ' ' ? '&nbsp;' : c.replace('&', '&amp;').replace('<', '&lt;'));
let seed = 11, s, total = {}, tick;
function start(text) { s = createSession(text); clearInterval(tick); tick = setInterval(draw, 250); draw(); $('text').focus(); }
function draw() {
  const st = stats(s, Date.now());
  $('text').innerHTML = [...s.target].map((c, i) => {
    const cls = i < s.typed.length ? (s.typed[i] === c ? 'ok' : 'no') : i === s.typed.length ? 'cur' : '';
    return `<span class="${cls}">${esc(c)}</span>`;
  }).join('');
  $('wpm').textContent = Math.round(st.wpm); $('acc').textContent = st.accuracy.toFixed(0); $('prog').textContent = s.typed.length; $('tot').textContent = s.target.length;
  const w = weakKeys(total, 6);
  $('weak').innerHTML = w.length ? w.map(([k, n]) => `<div class="key">${k === ' ' ? '␠' : k}<small>${n} missed</small></div>`).join('') : 'No mistakes recorded yet.';
  if (st.done) clearInterval(tick);
}
$('text').addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === ' ' || e.key === 'Backspace') e.preventDefault();
  const before = s.errors, next = press(s, e.key, Date.now());
  for (const [k, n] of Object.entries(next.errors)) total[k] = (total[k] ?? 0) + (n - (before[k] ?? 0));
  s = next; draw();
});
$('new').onclick = () => start(makeText(++seed, 25));
$('drill').onclick = () => start(drillText(++seed, total, 25));
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; };
start(makeText(seed, 25)); window.__ready = true;
window.__feed = (str, gapMs) => { const t0 = Date.now() - str.length * gapMs; let t = t0; for (const ch of str) { const before = s.errors, next = press(s, ch, t); for (const [k, n] of Object.entries(next.errors)) total[k] = (total[k] ?? 0) + (n - (before[k] ?? 0)); s = next; t += gapMs; } draw(); };
