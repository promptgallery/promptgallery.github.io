import { OPTIONS, START, MAX_SAVED, compose, swatch, normalise, readSaved, shuffle } from './core.js';
const $ = (id) => document.getElementById(id), KEY = 'promptgallery.wall', NS = 'http://www.w3.org/2000/svg', FIELDS = Object.keys(START);
const el = (t, text, cls) => { const e = document.createElement(t); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const label = (k, v) => OPTIONS[k].find((o) => o[0] === v)[1];
let uid = 0, saved = [], timer;
try { saved = readSaved(localStorage.getItem(KEY) ?? '[]'); } catch {}

function picture(v, alt) {
  const s = swatch(v), p = `s${uid++}-`, svg = document.createElementNS(NS, 'svg'), defs = document.createElementNS(NS, 'defs');
  const make = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, String(attrs[k]).replace('url(#', `url(#${p}`)); return e; };
  svg.setAttribute('viewBox', `0 0 ${s.w} ${s.h}`); svg.setAttribute('width', s.w); svg.setAttribute('height', s.h); svg.dataset.s = v.shape;
  if (alt) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', alt); } else svg.setAttribute('aria-hidden', 'true');
  for (const g of s.gradients) { const e = make(g.type + 'Gradient', { id: p + g.id, ...(g.type === 'linear' ? { x1: 0, y1: 0, x2: 0, y2: 1 } : {}) }); for (const [o, c, a] of g.stops) e.append(make('stop', { offset: o, 'stop-color': c, 'stop-opacity': a })); defs.append(e); }
  svg.append(defs, ...s.shapes.map((x) => make(x.tag, x.attrs))); return svg;
}
const read = () => normalise(Object.fromEntries(FIELDS.map((k) => [k, $(k).value])));
const caption = (v) => `${label('light', v.light)}. ${label('palette', v.palette)}. ${label('composition', v.composition)}.`;
function draw() {
  const v = read(), p = compose(v);
  $('frame').replaceChildren(picture(v, `Abstract swatch: ${caption(v)}`)); $('cap').textContent = caption(v);
  $('prompt').textContent = p || 'Enter a subject to make a prompt.'; $('copy').disabled = $('save').disabled = !p;
}
const say = (t) => { $('msg').textContent = t; clearTimeout(timer); timer = setTimeout(() => { $('msg').textContent = ''; }, 4000); };
async function copy(text) { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } }
function load(v) { v = normalise(v); for (const k of FIELDS) $(k).value = v[k]; draw(); }
function store() { try { localStorage.setItem(KEY, JSON.stringify(saved)); return true; } catch { return false; } }
function wall() {
  $('empty').hidden = saved.length > 0;
  $('saved').replaceChildren(...saved.map((v, i) => {
    const li = el('li'), open = el('button', null, 'hang'), acts = el('div', null, 'acts'), c = el('button', 'Copy'), d = el('button', 'Remove');
    for (const b of [open, c, d]) b.type = 'button';
    open.append(picture(v)); open.setAttribute('aria-label', `Open ${v.subject}`); open.onclick = () => { load(v); $('subject').focus({ preventScroll: true }); scrollTo(0, 0); };
    c.setAttribute('aria-label', `Copy prompt for ${v.subject}`); c.onclick = async () => { c.textContent = await copy(compose(v)) ? 'Copied' : 'Copy failed'; setTimeout(() => { c.textContent = 'Copy'; }, 1600); };
    d.setAttribute('aria-label', `Remove ${v.subject}`); d.onclick = () => { saved.splice(i, 1); store(); wall(); ($('saved').children[Math.min(i, saved.length - 1)]?.querySelector('button') ?? $('save')).focus(); };
    acts.append(c, d); li.append(open, el('p', v.subject), acts); return li;
  }));
}
for (const k in OPTIONS) $(k).append(...OPTIONS[k].map(([id, name]) => { const o = el('option', name); o.value = id; return o; }));
$('form').oninput = draw; $('form').onsubmit = (e) => e.preventDefault();
$('copy').onclick = async () => { if (await copy(compose(read()))) say('Prompt copied.'); else { getSelection().selectAllChildren($('prompt')); say('Copy failed. The prompt is selected, so press Ctrl+C.'); } };
$('save').onclick = () => {
  const v = read(), j = JSON.stringify(v);
  if (saved.some((x) => JSON.stringify(x) === j)) return say('That one is already on your wall.');
  if (saved.length >= MAX_SAVED) return say(`Your wall holds ${MAX_SAVED}. Remove one first.`);
  saved.unshift(v); const kept = store(); wall(); say(kept ? 'Saved to your wall below.' : 'Added, but this browser will not keep it after you close the page.');
};
$('svg').onclick = () => {
  const svg = picture(read(), 'Abstract swatch'), a = el('a'); const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
  a.href = url; a.download = 'swatch.svg'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$('shuffle').onclick = () => load(shuffle());
load(START); wall();
