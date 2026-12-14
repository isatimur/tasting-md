// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSheets, renderPreview } from '../skills/tasting-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/tasting-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/tasting-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A document with the attack in one named place. */
const FIELDS = {
  event: (a) => ({ event: a }),
  host: (a) => ({ host: a }),
  date: (a) => ({ date: a }),
  venue: (a) => ({ venue: a }),
  responsible: (a) => ({ responsible: a, kind: 'wine' }),
  words: (a) => ({ words: [a] }),
  flightName: (a) => ({ flights: [{ name: a, items: [{ name: 'I' }] }] }),
  itemName: (a) => ({ flights: [{ name: 'F', items: [{ name: a }] }] }),
  producer: (a) => ({ flights: [{ name: 'F', items: [{ name: 'I', producer: a }] }] }),
  origin: (a) => ({ flights: [{ name: 'F', items: [{ name: 'I', origin: a }] }] }),
  notes: (a) => ({ flights: [{ name: 'F', items: [{ name: 'I', notes: a }] }] }),
  guestName: (a) => ({ guests: [{ name: a, scores: [3] }] }),
};
const doc = (patch) => ({ event: 'E', kind: 'tea', flights: [{ name: 'F', items: [{ name: 'I' }] }], ...patch });

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|svg|iframe)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<b onmouse/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const [field, make] of Object.entries(FIELDS)) {
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) {
          for (const blind of [false, true]) assertSafe(renderSheets(doc(make(attack)), { theme, paper, blind }), `${field}/${theme}/${paper}/${blind}: ${attack}`);
        }
      }
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderSheets(doc({ lang: 'en" onload="alert(1)' }));
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview(doc({ event: ATTACKS[0], host: ATTACKS[1], venue: ATTACKS[2], flights: [{ name: ATTACKS[3], items: [{ name: ATTACKS[4] }] }] })), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261214;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const d = {
      event: text(10),
      host: text(6),
      venue: text(6),
      date: text(4),
      kind: 'wine',
      responsible: text(8),
      words: [text(3), text(3)],
      flights: [{ name: text(6), items: [{ name: text(8), producer: text(5), origin: text(5), notes: text(10) }] }],
      guests: [{ name: text(4), scores: [2] }],
    };
    try {
      assertSafe(renderSheets(d, { theme: THEME_IDS[i % THEME_IDS.length], blind: i % 2 === 0 }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(d)})`;
      throw e;
    }
  }
});
