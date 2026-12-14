// Engine tests: validation, rendering, blind mode, results maths, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, ITEM_LIMITS } from '../skills/tasting-md/scripts/lib/validate.mjs';
import { renderSheets, renderPreview, pageCount } from '../skills/tasting-md/scripts/lib/render.mjs';
import { textDir, langDir, esc } from '../skills/tasting-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/tasting-md/scripts/lib/papers.mjs';
import { KINDS, SCALES, summarize, flatItems, formatNum, responsibleLine, DEFAULT_RESPONSIBLE } from '../skills/tasting-md/scripts/lib/results.mjs';
import { THEMES, THEME_IDS } from '../skills/tasting-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = {
  event: 'Spring Cupping',
  kind: 'coffee',
  flights: [{ name: 'Washed', items: [{ name: 'Hill Lot', producer: 'Example Coop', origin: 'Highland Plot', notes: 'Roast date 3 Feb' }, { name: 'Valley Lot', origin: 'Low Plot' }] }],
};
const pages = (html) => (html.match(/<article class="sheet /g) || []).length;

test('there are at least five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('examples use invented names only: example.com style, no real brand hints', () => {
  for (const f of examples) assert.doesNotMatch(fs.readFileSync(path.join(root, 'examples', f), 'utf8'), /https?:\/\/(?!raw\.githubusercontent\.com\/isatimur)/, f);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({ kind: 'tea', flights: base.flights }).errors.join(), /"event" is required/);
  assert.match(validate({ ...base, event: '   ' }).errors.join(), /"event" is required and must be non-empty/);
  assert.match(validate({ ...base, kind: 'cider' }).errors.join(), /"kind" is "cider"/);
  assert.match(validate({ ...base, scale: 7 }).errors.join(), /"scale" is 7/);
  assert.match(validate({ ...base, blind: 'yes' }).errors.join(), /"blind" must be true or false/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, event: 'x'.repeat(81) }).errors.join(), /81 characters; the limit is 80/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a6' }).errors.join(), /"paper" is "a6"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, flights: [] }).errors.join(), /at least one flight/);
  assert.match(validate({ ...base, flights: [{ name: 'A', items: [] }] }).errors.join(), /at least one item/);
  assert.match(validate({ ...base, flights: [{ name: 'A', items: [{ name: 'x', year: 1 }] }] }).errors.join(), /unknown field "flights\[0\]\.items\[0\]\.year"/);
  assert.match(validate({ ...base, words: ['a'.repeat(25)] }).errors.join(), /words\[0\]/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
});

test('validate: flight, item, guest and score limits', () => {
  const item = { name: 'x' };
  const flight = (n) => ({ name: 'F', items: Array.from({ length: n }, () => item) });
  assert.match(validate({ ...base, flights: [flight(9)] }).errors.join(), /9 items; the limit is 8/);
  assert.match(validate({ ...base, flights: [flight(8), flight(8), flight(8)] }).errors.join(), /24 items; the limit is 20/);
  assert.match(validate({ ...base, flights: Array.from({ length: 6 }, () => flight(1)) }).errors.join(), /6 flights; the limit is 5/);
  assert.match(validate({ ...base, guests: [{ name: 'A', scores: [6, 1] }] }).errors.join(), /scores\[0\]" is 6; use a number from 0 to 5/);
  assert.match(validate({ ...base, guests: [{ name: 'A', scores: [1, 1, 1] }] }).errors.join(), /3 scores for 2 items/);
  assert.deepEqual(validate({ ...base, guests: [{ name: 'A', scores: [3, null] }] }).errors, []);
  assert.match(validate({ ...base, guests: Array.from({ length: 13 }, (_, i) => ({ name: `G${i}` })) }).errors.join(), /13 guests/);
  assert.match(validate({ ...base, guestRows: 0 }).errors.join(), /guestRows/);
  assert.equal(validate({ ...base, scale: 100, guests: [{ name: 'A', scores: [95, 80] }] }).errors.length, 0);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, host: '🍷'.repeat(60) }).errors, []);
  assert.equal(validate({ ...base, host: '🍷'.repeat(61) }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/tasting-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/tasting-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/tasting-md.schema.json to skills/tasting-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.properties.kind.enum, KINDS);
  assert.deepEqual(schema.properties.scale.enum, SCALES);
  assert.deepEqual(schema.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
  const itemProps = schema.properties.flights.items.properties.items.items.properties;
  for (const [k, max] of Object.entries(ITEM_LIMITS)) assert.equal(itemProps[k].maxLength, max, k);
});

test('render: one page per flight, then host sheet, mats and results', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderSheets(base, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal(pages(html), pageCount(base));
      assert.equal(pageCount(base), 4);
      for (const type of ['guest', 'host', 'mats', 'results']) assert.match(html, new RegExp(`sheet-${type} theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Spring Cupping<\/title>/);
    }
  }
  assert.equal(pageCount(load('claret-evening.json')), 5);
});

test('render: options override the document; unknown theme and paper throw', () => {
  assert.match(renderSheets({ ...base, theme: 'pop' }), /theme-pop/);
  assert.match(renderSheets({ ...base, theme: 'pop' }, { theme: 'lab' }), /sheet-guest theme-lab/);
  assert.throws(() => renderSheets(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderSheets(base, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderSheets(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderSheets(base), /fonts\.googleapis/);
});

test('scoring: 5 and 10 print tick boxes, 20 and 100 print a write-in box', () => {
  const boxes = (scale) => (renderSheets({ ...base, scale }).match(/<span class="box">/g) || []).length;
  assert.equal(boxes(5), 5 * 2);
  assert.equal(boxes(10), 10 * 2);
  assert.match(renderSheets({ ...base, scale: 20 }), /Score, out of 20/);
  assert.match(renderSheets({ ...base, scale: 100 }), /<u>\/ 100<\/u>/);
  assert.doesNotMatch(renderSheets({ ...base, scale: 100 }), /<span class="box">/);
});

test('blind mode hides names, producers, origins and notes on guest sheets and mats', () => {
  const doc = { ...base, blind: true };
  const html = renderSheets(doc);
  const guest = html.split('<article ').filter((s) => /^class="sheet sheet-(guest|mats)/.test(s));
  assert.equal(guest.length, 2);
  for (const s of guest) {
    for (const secret of ['Hill Lot', 'Valley Lot', 'Example Coop', 'Highland Plot', 'Low Plot', 'Roast date']) assert.ok(!s.includes(secret), `${secret} must not appear`);
  }
  // The host sheet reveals everything.
  const host = html.split('<article ').find((s) => s.startsWith('class="sheet sheet-host'));
  for (const reveal of ['Hill Lot', 'Valley Lot', 'Example Coop', 'Highland Plot', 'Roast date']) assert.ok(host.includes(reveal), reveal);
  // Not blind: names show on the guest sheet and mats, host notes still do not.
  const open = renderSheets(base).split('<article ').filter((s) => /^class="sheet sheet-(guest|mats)/.test(s));
  for (const s of open) {
    assert.ok(s.includes('Hill Lot'));
    assert.ok(!s.includes('Roast date'));
  }
  // The option overrides the file both ways.
  assert.ok(!renderSheets(base, { blind: true }).split('<article ')[1].includes('Hill Lot'));
  assert.ok(renderSheets(doc, { blind: false }).split('<article ')[1].includes('Hill Lot'));
});

test('results: totals, averages and ranks are computed; a skipped score is not a zero', () => {
  const doc = {
    ...base,
    flights: [{ name: 'F', items: [{ name: 'A' }, { name: 'B' }, { name: 'C' }] }],
    guests: [{ name: 'Ana', scores: [4, 5, 3] }, { name: 'Bo', scores: [5, 3, 3] }, { name: 'Cy', scores: [4, null, 2] }],
  };
  const s = summarize(doc);
  assert.deepEqual(s.items.map((r) => [r.total, r.count, formatNum(r.avg), r.rank]), [[13, 3, '4.33', 1], [8, 2, '4', 2], [8, 3, '2.67', 3]]);
  assert.deepEqual(s.guests.map((g) => g.total), [12, 11, 6]);
  const tie = summarize({ ...doc, guests: [{ name: 'X', scores: [3, 3, 1] }] });
  assert.deepEqual(tie.items.map((r) => r.rank), [1, 1, 3]);
  assert.equal(summarize(base), null);
  assert.equal(formatNum(3.5), '3.5');
  assert.equal(formatNum(4), '4');
  const html = renderSheets(doc).split('<article ').find((x) => x.startsWith('class="sheet sheet-results'));
  assert.match(html, /<td class="c-t">13<\/td><td class="c-a">4\.33<\/td><td class="c-r">1<\/td>/);
  assert.match(html, /<td class="c-t">8<\/td><td class="c-a">2\.67<\/td><td class="c-r">3<\/td>/);
  assert.match(html, /Taster total<\/td><td class="c-s">12<\/td><td class="c-s">11<\/td><td class="c-s">6<\/td>/);
});

test('results: without guests the grid has blank columns to write in', () => {
  const html = renderSheets({ ...base, guestRows: 5 }).split('<article ').find((x) => x.startsWith('class="sheet sheet-results'));
  assert.equal((html.match(/<th class="c-g">/g) || []).length, 5);
  assert.doesNotMatch(html, /<td class="c-a">\d/);
  assert.equal((renderSheets(base).match(/<th class="c-g">/g) || []).length, 8);
});

test('flat items run 1..n across flights', () => {
  const items = flatItems(load('claret-evening.json'));
  assert.deepEqual(items.map((i) => i.n), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(items.map((i) => i.fi), [0, 0, 0, 1, 1, 1]);
});

test('drinking responsibly: printed for wine, beer and whisky; never for the non-alcoholic examples', () => {
  for (const kind of ['wine', 'beer', 'whisky']) assert.equal(responsibleLine({ kind }), DEFAULT_RESPONSIBLE);
  for (const kind of ['coffee', 'tea', 'cheese', 'chocolate']) assert.equal(responsibleLine({ kind }), '');
  assert.equal(responsibleLine({ kind: 'wine', responsible: 'Own line.' }), 'Own line.');
  assert.equal(responsibleLine({ kind: 'wine', responsible: '   ' }), DEFAULT_RESPONSIBLE);
  for (const f of examples) {
    const doc = load(f);
    const html = renderSheets(doc);
    const has = html.includes('drink responsibly');
    assert.equal(has, ['wine', 'beer', 'whisky'].includes(doc.kind) && !doc.responsible, f);
  }
  assert.ok(examples.some((f) => !['wine', 'beer', 'whisky'].includes(load(f).kind)), 'one example is non-alcoholic');
});

test('preview: the first guest sheet in each theme, with labels', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal(pages(html), THEME_IDS.length);
  assert.equal((renderPreview(base, { themes: ['pop'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = load('cocoa-club.json');
  assert.deepEqual(validate(doc).errors, []);
  const html = renderSheets(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="s-title" dir="auto">الداكنة<\/h1>/);
  const jp = renderSheets({ ...base, event: '珈琲の会', flights: [{ name: '浅煎り', items: [{ name: 'エチオピア' }] }] });
  assert.match(jp, /エチオピア/);
  assert.match(jp, /<html lang="en" dir="ltr"/);
});

test('every theme has an id, label, mood, fonts and scoped CSS; the five are distinct', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length > 0);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  assert.equal(new Set(Object.values(THEMES).map((t) => t.fonts.join('|'))).size, 5, 'each theme has its own type');
});
