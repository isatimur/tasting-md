// What `npm run print-check` prints. The kit (skill-kit) does the rest:
// it opens each case in Chromium, prints it to PDF, and checks the page count and the text scale.
// Every example x theme x paper must print on one page.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSheets, pageCount } from '../skills/tasting-md/scripts/lib/render.mjs';
import { validate } from '../skills/tasting-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/tasting-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/tasting-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function* cases() {
  const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
  for (const file of examples) {
    const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
    const { errors } = validate(doc);
    if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        // One guest sheet per flight, plus the host sheet, the mats and the results grid.
        yield { name: `${path.basename(file, '.json')}-${theme}-${paper}`, html: renderSheets(doc, { theme, paper }), pages: pageCount(doc) };
        // Blind mode changes the guest sheets and mats; it must not change the page count.
        yield { name: `${path.basename(file, '.json')}-${theme}-${paper}-blind`, html: renderSheets(doc, { theme, paper, blind: true }), pages: pageCount(doc) };
      }
    }
  }
}

// Below this the fit script has shrunk the text too far to read.
export const minScale = 0.7;

// Every sheet must be one whole page: nothing clipped inside its body, and no ink past the sheet edge.
export async function measure(page) {
  const bad = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('.sheet').forEach((s, i) => {
      const b = s.querySelector('.s-body');
      if (b && b.scrollHeight > b.clientHeight + 1) out.push(`sheet ${i + 1} body clipped`);
      const r = s.getBoundingClientRect();
      s.querySelectorAll('.s-foot,.row,.mat,.tbl').forEach((el) => {
        const e = el.getBoundingClientRect();
        if (e.bottom > r.bottom + 1 || e.right > r.right + 1) out.push(`sheet ${i + 1}: ${el.className || el.tagName} leaves the page`);
      });
    });
    return out;
  });
  return { ok: bad.length === 0, note: bad.slice(0, 3).join('; ') };
}
