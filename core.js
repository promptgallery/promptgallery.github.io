// Prompt wording and swatch geometry. No DOM access.
export const LIMIT = 400, MAX_SAVED = 60;

// Each entry: [id, label, words used in the prompt]
export const OPTIONS = {
  light: [
    ['golden', 'Low golden sun', 'low golden hour sunlight, long soft shadows'], ['overcast', 'Overcast', 'even overcast light, very soft shadows'],
    ['noon', 'Hard midday sun', 'hard midday sun, crisp dark shadows'], ['blue', 'Blue hour', 'cool blue hour light just after sunset'],
    ['window', 'Window light', 'soft light from one side window'], ['lamp', 'Single lamp', 'one warm lamp in a dark room'],
    ['back', 'Backlight', 'strong backlight with a bright rim around the subject'], ['neon', 'Neon', 'coloured neon light from two sides at night'],
  ],
  medium: [
    ['photo35', 'Photo, 35mm lens', 'photograph, 35mm lens, natural perspective'], ['photo85', 'Photo, 85mm lens', 'photograph, 85mm lens, shallow depth of field'],
    ['macro', 'Photo, macro lens', 'macro photograph, fine surface detail'], ['wideangle', 'Photo, wide-angle lens', 'wide-angle photograph, deep focus'],
    ['watercolour', 'Watercolour', 'watercolour on cold-pressed paper, visible washes'], ['oil', 'Oil paint', 'oil painting, thick visible brush marks'],
    ['linocut', 'Linocut print', 'linocut print, bold carved shapes, two inks'], ['pencil', 'Pencil drawing', 'graphite pencil drawing, fine hatching'],
    ['gouache', 'Gouache', 'gouache painting, flat matte shapes'], ['clay', 'Clay model', 'handmade clay model, small set, visible fingerprints'],
    ['paper', 'Cut paper', 'layered cut paper, small cast shadows'], ['render', '3D render', '3D render, physically based materials'],
  ],
  mood: [
    ['calm', 'Calm', 'calm, quiet mood'], ['joyful', 'Joyful', 'joyful, lively mood'], ['tense', 'Tense', 'tense, uneasy mood'],
    ['nostalgic', 'Nostalgic', 'nostalgic, gentle mood'], ['mysterious', 'Mysterious', 'mysterious, still mood'], ['grand', 'Grand', 'grand, awe-filled mood'],
  ],
  composition: [
    ['thirds', 'Off centre', 'subject placed off centre on a third'], ['centre', 'Centred', 'centred subject, clear space around it'],
    ['symmetry', 'Symmetrical', 'symmetrical composition'], ['close', 'Close-up', 'tight close-up filling the frame'],
    ['wide', 'Wide view', 'wide view, small subject in a large space'], ['above', 'From above', 'seen from directly above'],
    ['lines', 'Leading lines', 'leading lines drawing the eye to the subject'],
  ],
  palette: [
    ['ember', 'Rust, amber, ink', 'palette of rust, amber and ink blue', ['#1f2a44', '#a63d22', '#e39a35', '#f6e2b8']],
    ['tide', 'Teal, sand, coral', 'palette of teal, sand and coral', ['#0f4c5c', '#3b8f92', '#e76f51', '#f0ddb9']],
    ['moss', 'Moss, clay, cream', 'palette of moss green, clay and cream', ['#2f3e2c', '#6f8449', '#bf7a50', '#f1ead2']],
    ['frost', 'Slate, ice, lemon', 'palette of slate, ice blue and pale lemon', ['#33475b', '#7fa6bf', '#f2e27a', '#e8f1f5']],
    ['berry', 'Plum, rose, mint', 'palette of plum, dusty rose and mint', ['#4a1f3d', '#b9566f', '#93c9b1', '#f5dfdc']],
    ['ink', 'Black, grey, white', 'black, grey and white only', ['#1b1b1b', '#5f5f5f', '#a9a9a9', '#f2f2f2']],
  ],
  shape: [['landscape', 'Landscape 3:2', '3:2 landscape format', [300, 200]], ['square', 'Square 1:1', 'square 1:1 format', [240, 240]], ['portrait', 'Portrait 2:3', '2:3 portrait format', [200, 300]]],
};
export const START = { subject: 'an old rowing boat', setting: 'a flooded meadow at the edge of a village', light: 'golden', medium: 'photo35', mood: 'calm', composition: 'thirds', palette: 'ember', shape: 'landscape', avoid: '' };
export const IDEAS = {
  subject: ['a lighthouse keeper', 'a stack of blue bowls', 'a fox asleep', 'a paper kite', 'an empty tram', 'a ripe pomegranate', 'a heron', 'a repair bench full of clocks'],
  setting: ['a salt flat after rain', 'a narrow stairwell', 'a greenhouse in winter', 'a harbour wall', 'a hillside of terraced fields', 'a plain linen tablecloth', 'a rooftop at the edge of a city'],
};
const text = (s) => String(s ?? '').toWellFormed().replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
const find = (kind, id) => OPTIONS[kind].find((o) => o[0] === id) ?? OPTIONS[kind][0];

// Keeps only known options and short text, so stored or damaged data is safe to use.
export function normalise(v) {
  const out = {};
  for (const k of ['subject', 'setting', 'avoid']) out[k] = [...text(v?.[k])].slice(0, LIMIT).join('');
  for (const k in OPTIONS) out[k] = find(k, v?.[k])[0];
  return out;
}
export function compose(v) {
  const c = normalise(v), strip = (s) => s.replace(/[\s,.;:]+$/, ''), subject = strip(c.subject);
  if (!subject) return '';
  const setting = strip(c.setting).replace(/^(?:in|on|at|inside|under|near|beside|by|over|above|against|among|between|behind|along|outside|within)\b/i, (m) => m.toLowerCase());
  const place = !setting ? '' : /^(?:in|on|at|inside|under|near|beside|by|over|above|against|among|between|behind|along|outside|within)\b/.test(setting) ? ' ' + setting : ', set in ' + setting;
  const main = subject[0].toUpperCase() + subject.slice(1) + place;
  const rest = ['light', 'mood', 'composition', 'palette', 'shape'].map((k) => find(k, c[k])[2]);
  const medium = find('medium', c.medium)[2];
  const avoid = strip(c.avoid);
  return `${main}. ${medium[0].toUpperCase() + medium.slice(1)}. ${[rest[0], rest[1], rest[2]].join(', ').replace(/^./, (x) => x.toUpperCase())}. ${rest[3][0].toUpperCase() + rest[3].slice(1)}, ${rest[4]}.` + (avoid ? ` Avoid: ${avoid}.` : '');
}

function random(seed) {
  let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

// How each light treats the scene: sky tint, land tint, how much tint, and the light source.
const LIGHT = {
  golden: { sky: '#ffcf7a', land: '#7a3b1e', t: 0.3, sun: [0.72, 0.5, 0.11], glow: 0.6, colour: '#fff0c2' },
  overcast: { sky: '#d5d8da', land: '#8d9294', t: 0.55, sun: null, glow: 0 },
  noon: { sky: '#ffffff', land: '#ffffff', t: 0.1, sun: [0.6, 0.14, 0.06], glow: 0.25, colour: '#ffffff', shadow: true },
  blue: { sky: '#27457f', land: '#101f45', t: 0.62, sun: [0.3, 0.2, 0.035], glow: 0.15, colour: '#dfe9ff' },
  window: { sky: '#6b6257', land: '#3d3832', t: 0.4, sun: null, glow: 0, beam: true, colour: '#fff6df' },
  lamp: { sky: '#120d0a', land: '#120d0a', t: 0.72, sun: [0.38, 0.4, 0.05], glow: 0.8, colour: '#ffcf87' },
  back: { sky: '#fff4dc', land: '#0d0d12', t: 0.7, sun: [0.5, 0.46, 0.2], glow: 0.7, colour: '#ffffff' },
  neon: { sky: '#0c0f24', land: '#0c0f24', t: 0.72, sun: null, glow: 0, pair: ['#ff3d8b', '#21d4e8'] },
};
// Returns plain shape data: { w, h, gradients, shapes }. The same choices always give the same picture.
export function swatch(v) {
  const c = normalise(v), [w, h] = find('shape', c.shape)[3], [dark, mid, accent, pale] = find('palette', c.palette)[3], L = LIGHT[c.light];
  const mono = c.palette === 'ink', grey = (x) => { if (!mono) return x; const n = Math.round(parseInt(x.slice(1, 3), 16) * 0.3 + parseInt(x.slice(3, 5), 16) * 0.59 + parseInt(x.slice(5, 7), 16) * 0.11); return mix('#000000', '#ffffff', n / 255); };
  const r = random([c.light, c.mood, c.composition, c.palette, c.shape].join()), sky = (x) => mix(x, grey(L.sky), L.t), land = (x) => mix(x, grey(L.land), L.t), lit = L.colour && grey(L.colour);
  const n = (x) => Math.round(x * 10) / 10, rough = { calm: 0.25, joyful: 0.8, tense: 1.5, nostalgic: 0.45, mysterious: 0.6, grand: 1.1 }[c.mood], sharp = c.mood === 'tense';
  const gradients = [{ id: 'sky', type: 'linear', stops: [[0, sky(mix(mid, dark, 0.25)), 1], [1, sky(pale), 1]] }], shapes = [];
  const put = (tag, attrs) => shapes.push({ tag, attrs });
  put('rect', { width: w, height: h, fill: 'url(#sky)' });
  const symmetric = c.composition === 'symmetry' || c.composition === 'centre';
  const glow = (id, x, y, R, colour, a) => { gradients.push({ id, type: 'radial', stops: [[0, colour, a], [1, colour, 0]] }); put('circle', { cx: n(x), cy: n(y), r: n(R), fill: `url(#${id})` }); };
  let sx = 0, sy = 0;
  if (L.sun) {
    sx = (symmetric ? 0.5 : L.sun[0]) * w; sy = L.sun[1] * h;
    glow('glow', sx, sy, w * 0.62, lit, L.glow); put('circle', { cx: n(sx), cy: n(sy), r: n(L.sun[2] * w), fill: lit });
  }
  const colours = [mix(mid, pale, 0.35), mid, mix(accent, mid, 0.25), dark];
  const wave = (base, amp, phase, fill) => {
    const pts = []; for (let i = 0; i <= 8; i++) { const x = symmetric ? Math.abs(i - 4) : i; pts.push([i * w / 8, base + Math.sin(x * 1.1 + phase) * amp + (sharp ? (x % 2 ? -amp : amp) * 0.7 : 0)]); }
    let d = `M0 ${h}L0 ${n(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) { const [x, y] = pts[i], [px, py] = pts[i - 1], m = (x + px) / 2; d += sharp ? `L${n(x)} ${n(y)}` : `C${n(m)} ${n(py)} ${n(m)} ${n(y)} ${n(x)} ${n(y)}`; }
    put('path', { d: d + `L${w} ${h}Z`, fill });
  };
  let fx = w * (symmetric || c.composition === 'lines' ? 0.5 : 0.33), fy = h * 0.64, size = Math.min(w, h) * 0.13;
  if (c.composition === 'above') {
    put('rect', { width: w, height: h, fill: land(mix(mid, pale, 0.3)), opacity: 0.75 });
    for (let i = 0; i < 9; i++) put('circle', { cx: n(r() * w), cy: n(r() * h), r: n(Math.min(w, h) * (0.06 + r() * 0.12)), fill: land(colours[i % 4]), opacity: 0.9 });
    fx = w / 2; fy = h / 2; size *= 1.3;
  } else if (c.composition === 'lines') {
    const hy = h * 0.55; put('rect', { y: n(hy), width: w, height: n(h - hy), fill: land(dark) });
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 1.6 - 0.3, b = a + 0.115; put('path', { d: `M${n(w / 2)} ${n(hy)}L${n(a * w)} ${h}L${n(b * w)} ${h}Z`, fill: land(i % 2 ? accent : mix(mid, pale, 0.4)) }); }
    fy = hy - size * 0.4; size *= 0.8;
  } else if (c.composition === 'close') {
    wave(h * 0.55, h * 0.05 * rough, r() * 6, land(colours[1])); fx = w * 0.46; fy = h * 0.62; size = Math.min(w, h) * 0.46;
  } else {
    const top = c.composition === 'wide' ? 0.68 : 0.5; for (let i = 0; i < 4; i++) wave(h * (top + i * (1 - top) / 4.2), h * 0.05 * rough, r() * 6, land(colours[i]));
    if (c.composition === 'wide') { size *= 0.35; fx = w * 0.66; fy = h * 0.69; }
  }
  // The abstract subject: a block and a disc that catch the light.
  const face = land(accent), edge = L.sun ? lit : mix(face, '#ffffff', 0.35), side = L.sun ? Math.sign(sx - fx) || 1 : -1;
  if (L.shadow) put('ellipse', { cx: n(fx - side * size * 0.7), cy: n(fy + size), rx: n(size * 1.3), ry: n(size * 0.22), fill: '#000000', opacity: 0.55 });
  put('circle', { cx: n(fx), cy: n(fy), r: n(size), fill: mix(face, edge, 0.45) });
  put('circle', { cx: n(fx - side * size * 0.16), cy: n(fy + size * 0.07), r: n(size * 0.88), fill: face });
  put('rect', { x: n(fx - size * 0.32), y: n(fy - size * 0.1), width: n(size * 0.64), height: n(size * 1.1), fill: land(dark) });
  if (L.beam) { put('path', { d: `M0 ${n(h * 0.08)}L${n(w * 0.16)} 0L${n(w * 0.95)} ${n(h * 0.72)}L${n(w * 0.6)} ${h}L${n(w * 0.3)} ${h}Z`, fill: lit, opacity: 0.38 }); put('path', { d: `M0 ${n(h * 0.42)}L${n(w * 0.62)} ${h}L${n(w * 0.57)} ${h}L0 ${n(h * 0.47)}Z`, fill: grey(L.land), opacity: 0.45 }); }
  if (L.pair) { glow('left', 0, h * 0.45, w * 0.7, grey(L.pair[0]), 0.75); glow('right', w, h * 0.55, w * 0.7, grey(L.pair[1]), 0.65); }
  if (c.light === 'overcast') put('rect', { width: w, height: h, fill: '#e3e5e6', opacity: 0.18 });
  return { w, h, gradients, shapes };
}
export function shuffle(rand = Math.random) {
  const one = (a) => a[Math.floor(rand() * a.length)], out = { subject: one(IDEAS.subject), setting: one(IDEAS.setting), avoid: '' };
  for (const k in OPTIONS) out[k] = one(OPTIONS[k])[0];
  return out;
}
export function readSaved(json) {
  try { const a = JSON.parse(json); return Array.isArray(a) ? a.map(normalise).filter((x) => x.subject).slice(0, MAX_SAVED) : []; } catch { return []; }
}
