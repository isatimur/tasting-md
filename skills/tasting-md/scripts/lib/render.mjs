// Render a tasting document to one self-contained HTML file of print pages:
// one guest sheet per flight, a host sheet, place mats and a results grid.
// Every page is one .sheet. A small inline script shrinks the text of a sheet
// until it fits (data-fit="ok" on <html>).

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { KIND_LABEL, DEFAULT_SCALE, DEFAULT_GUEST_ROWS, flatItems, summarize, formatNum, responsibleLine } from './results.mjs';

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d8d2c6;min-height:100vh;display:flex;flex-direction:column;align-items:center;gap:28px;padding:32px 16px}
.sheet{position:relative;flex:none;width:var(--w);height:calc(var(--h) - .4mm);overflow:hidden;display:flex;flex-direction:column;
  font-size:calc(var(--k) * var(--scale, 1) * 10pt);box-shadow:0 1px 2px rgba(0,0,0,.1),0 16px 40px rgba(0,0,0,.18);overflow-wrap:anywhere}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
body.previews{flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:40px}
@media print{
  html,body{width:var(--page-w)}
  body{background:none;padding:0;display:block;min-height:0}
  .sheet{box-shadow:none;break-after:page;break-inside:avoid}
  .sheet:last-child{break-after:auto}
}`;

// Shrink each sheet's text in small steps until its body fits. Runs again after
// web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('.sheet').forEach(function(c){var b=c.querySelector('.s-body');var s=1;c.style.setProperty('--scale','1');while(b&&b.scrollHeight>b.clientHeight+1&&s>0.56){s=Math.round((s-0.03)*100)/100;c.style.setProperty('--scale',String(s));}c.setAttribute('data-scale',String(s));if(b&&b.scrollHeight>b.clientHeight+1)bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const t = (s) => esc(s);
const auto = (s, tag = 'span', cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} dir="auto">${t(s)}</${tag}>`;

/** The page shell every sheet shares: top bar, title row, body, foot. */
function sheet(cx, { type, brand, docLabel, title, right, body, foot = true }) {
  const { doc, theme, paper } = cx;
  const k = (paper.w / 210).toFixed(4);
  const meta = [doc.venue, doc.date].filter(Boolean);
  const resp = responsibleLine(doc);
  return `<article class="sheet sheet-${type} theme-${theme.id}" style="--w:${paper.w}mm;--h:${paper.h}mm;--k:${k}">
<header class="s-top"><p class="s-brand" dir="auto">${t(brand)}</p><p class="s-doc">${t(docLabel)}</p></header>
<div class="s-title-row"><div class="s-titles"><h1 class="s-title" dir="auto">${t(title)}</h1><p class="s-event" dir="auto">${t(doc.event)}${doc.host ? ` · hosted by ${t(doc.host)}` : ''}</p></div>${right || ''}</div>
<div class="s-body">${body}</div>
${foot ? `<footer class="s-foot"><span class="s-resp" dir="auto">${t(resp)}</span><span class="s-meta" dir="auto">${meta.map(t).join(' · ')}</span></footer>` : ''}
</article>`;
}

function scoreBlock(scale) {
  if (scale <= 10) {
    const boxes = Array.from({ length: scale }, (_, i) => `<span class="box"><i></i><u>${i + 1}</u></span>`).join('');
    return `<div class="score"><span class="lbl">Score, 1 to ${scale}</span><div class="boxes">${boxes}</div></div>`;
  }
  return `<div class="score"><span class="lbl">Score, out of ${scale}</span><div class="big-score"><i></i><u>/ ${scale}</u></div></div>`;
}

/** Guest sheet: one flight. Blind mode prints the number only. */
function guestSheet(cx, flight, fi, items) {
  const { doc } = cx;
  const scale = doc.scale || DEFAULT_SCALE;
  const blind = !!cx.blind;
  const mine = items.filter((it) => it.fi === fi);
  const rows = mine
    .map((it) => {
      const who = blind
        ? ''
        : `<p class="who">${auto(it.name, 'b')}${[it.producer, it.origin].filter(Boolean).length ? `<span class="sub" dir="auto">${[it.producer, it.origin].filter(Boolean).map(t).join(' · ')}</span>` : ''}</p>`;
      return `<li class="row"><span class="num">${it.n}</span><div class="mid">${who}${scoreBlock(scale)}</div><div class="notes"><span class="lbl">Notes</span><i class="nl"></i></div></li>`;
    })
    .join('\n');
  const words = (doc.words || []).length
    ? `<div class="words"><span class="lbl">Words to borrow</span>${doc.words.map((w) => auto(w)).join('')}</div>`
    : '';
  const right = `<p class="s-name"><span class="lbl">Taster</span><i></i></p>`;
  return sheet(cx, {
    type: 'guest',
    brand: KIND_LABEL[doc.kind],
    docLabel: `Tasting sheet · Flight ${fi + 1} of ${doc.flights.length}${blind ? ' · Blind' : ''}`,
    title: flight.name,
    right,
    body: `<ol class="rows">${rows}</ol>${words}`,
  });
}

/** Host sheet: the reveal, every item with its producer, origin and host notes. */
function hostSheet(cx, items) {
  const { doc } = cx;
  const body = doc.flights
    .map((flight, fi) => {
      const rows = items
        .filter((it) => it.fi === fi)
        .map((it) => `<tr><td class="c-n">${it.n}</td><td>${auto(it.name, 'b')}</td><td>${auto(it.producer || '')}</td><td>${auto(it.origin || '')}</td><td class="c-notes">${auto(it.notes || '')}</td></tr>`)
        .join('');
      return `<tr class="fl-h"><th colspan="5" dir="auto">Flight ${fi + 1} · ${t(flight.name)}</th></tr>${rows}`;
    })
    .join('');
  const intro = cx.blind ? 'Blind tasting. Guest sheets and mats show numbers only. Keep this page out of sight until the reveal.' : 'Names are printed on the guest sheets. Use this page for your own notes.';
  return sheet(cx, {
    type: 'host',
    brand: 'For the host',
    docLabel: 'Host sheet · Reveal',
    title: 'The reveal',
    right: `<p class="s-intro">${t(intro)}</p>`,
    body: `<table class="tbl"><thead><tr><th class="c-n">#</th><th>Item</th><th>Producer</th><th>Origin</th><th>Host notes</th></tr></thead><tbody>${body}</tbody></table>`,
  });
}

/** Place mats: one strip per flight with a numbered circle per glass. */
function matsSheet(cx, items) {
  const { doc } = cx;
  const strips = doc.flights
    .map((flight, fi) => {
      const mine = items.filter((it) => it.fi === fi);
      const circles = mine
        .map((it) => `<div class="cw"><span class="circle"><b>${it.n}</b></span>${cx.blind ? '' : auto(it.name, 'em')}</div>`)
        .join('');
      return `<section class="mat" style="--n:${mine.length}"><header><span class="mat-kind" dir="auto">${t(doc.event)}</span><span class="mat-flight" dir="auto">Flight ${fi + 1} · ${t(flight.name)}</span></header><div class="circles">${circles}</div></section>`;
    })
    .join('');
  return sheet(cx, {
    type: 'mats',
    brand: KIND_LABEL[doc.kind],
    docLabel: 'Place mats · Cut along the lines',
    title: 'Place mats',
    right: '',
    body: `<div class="mats">${strips}</div>`,
  });
}

/** Results grid: one row per item, one column per guest, with totals and averages. */
function resultsSheet(cx, items) {
  const { doc } = cx;
  const sum = summarize(doc);
  const cols = sum ? doc.guests.length : Math.min(doc.guestRows || DEFAULT_GUEST_ROWS, 12);
  const head = Array.from({ length: cols }, (_, g) => `<th class="c-g">${sum ? `<span dir="auto">${t(doc.guests[g].name)}</span>` : ''}</th>`).join('');
  const rows = items
    .map((it, i) => {
      const cells = Array.from({ length: cols }, (_, g) => {
        const v = sum ? (doc.guests[g].scores || [])[i] : undefined;
        return `<td class="c-s">${typeof v === 'number' ? formatNum(v) : ''}</td>`;
      }).join('');
      const r = sum ? sum.items[i] : null;
      return `<tr><td class="c-n">${it.n}</td><td class="c-name">${auto(it.name)}</td>${cells}<td class="c-t">${r && r.count ? formatNum(r.total) : ''}</td><td class="c-a">${r && r.count ? formatNum(r.avg) : ''}</td><td class="c-r">${r && r.rank ? r.rank : ''}</td></tr>`;
    })
    .join('');
  const foot = `<tr class="gt"><td class="c-n"></td><td class="c-name">Taster total</td>${Array.from({ length: cols }, (_, g) => `<td class="c-s">${sum && sum.guests[g].count ? formatNum(sum.guests[g].total) : ''}</td>`).join('')}<td></td><td></td><td></td></tr>`;
  const scale = doc.scale || DEFAULT_SCALE;
  return sheet(cx, {
    type: 'results',
    brand: KIND_LABEL[doc.kind],
    docLabel: 'Results grid',
    title: 'Results',
    right: `<p class="s-intro">Scores out of ${scale}. Total adds the column; average divides by the tasters who scored.</p>`,
    body: `<table class="tbl res"><thead><tr><th class="c-n">#</th><th class="c-name">Item</th>${head}<th class="c-t">Total</th><th class="c-a">Avg</th><th class="c-r">Rank</th></tr></thead><tbody>${rows}${foot}</tbody></table>`,
  });
}

/** All pages for one theme: guest sheets, host sheet, mats, results. */
function pages(doc, theme, paper, blind) {
  const cx = { doc, theme, paper, blind };
  const items = flatItems(doc);
  return [...doc.flights.map((f, fi) => guestSheet(cx, f, fi, items)), hostSheet(cx, items), matsSheet(cx, items), resultsSheet(cx, items)];
}

/** The number of printed pages a document makes. */
export const pageCount = (doc) => doc.flights.length + 3;

function page({ doc, themes, paper, body, webfonts, cls = '' }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.event)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((x) => x.css).join('\n')}
</style>
</head>
<body${cls ? ` class="${cls}"` : ''}>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render every page. Options override the document's theme, paper and blind mode. */
export function renderSheets(doc, { theme, paper, blind, webfonts = true } = {}) {
  const th = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const b = blind === undefined ? !!doc.blind : !!blind;
  return page({ doc, themes: [th], paper: p, body: pages(doc, th, p, b).join('\n'), webfonts });
}

/** Render the first guest sheet in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, blind, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const b = blind === undefined ? !!doc.blind : !!blind;
  const body = list
    .map((th) => `<figure class="preview">${pages(doc, th, p, b)[0]}<figcaption>${esc(th.id)} <span>· ${esc(th.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, paper: p, body, webfonts, cls: 'previews' });
}
