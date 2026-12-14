// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/shots/<theme>.jpg                 the guest sheet of the first example, one per theme
//   site/shots/claret-{mats,host,results}.jpg  the other three sheet types in the default theme
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSheets } from '../skills/tasting-md/scripts/lib/render.mjs';
import { validate } from '../skills/tasting-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/tasting-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/tasting-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderSheets(doc, { theme }));
    pages.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  const first = path.basename(examples[0], '.json');
  const shotDoc = JSON.parse(readFileSync(path.join(root, 'examples', examples[0]), 'utf8'));
  // Shots show the names, so the sheets read as real score sheets: render with blind off.
  const tmp = path.join(root, '.cache');
  mkdirSync(tmp, { recursive: true });
  await withBrowser(async ({ page, open }) => {
    for (const theme of THEME_IDS) {
      const file = path.join(tmp, `shots-${theme}.html`);
      writeFileSync(file, renderSheets(shotDoc, { theme, blind: false }));
      await open(file);
      const fit = await page.evaluate(() => document.documentElement.dataset.fit);
      if (fit !== 'ok') throw new Error(`${first}-${theme}: the text does not fit the page`);
      const sheets = await page.$$('.sheet');
      const take = async (el, name) => {
        await el.screenshot({ path: path.join(shotDir, name), type: 'jpeg', quality: 88 });
        console.log(`shot site/shots/${name}`);
      };
      await take(sheets[0], `${theme}.jpg`);
      if (theme === 'claret') {
        const n = sheets.length;
        await take(sheets[n - 3], 'claret-host.jpg');
        await take(sheets[n - 2], 'claret-mats.jpg');
        await take(sheets[n - 1], 'claret-results.jpg');
      }
    }
  }, { viewport: { width: 900, height: 1200 }, deviceScaleFactor: 2 });
}
