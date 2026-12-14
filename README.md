# tasting-md

[![CI](https://github.com/isatimur/tasting-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/tasting-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/tasting-md)](https://github.com/isatimur/tasting-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-5b1424)](https://isatimur.github.io/tasting-md/)

Give your agent the line-up, get tasting sheets and score cards to print.

![A guest tasting sheet in the claret theme: three wines, score boxes, note lines and aroma words](site/shots/claret.jpg)

tasting-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/tasting-md/

## What it does

- Turns a line-up (wine, coffee, tea, beer, cheese, chocolate or whisky) into one print-ready HTML file.
- Prints a guest sheet for each flight, a host sheet with the reveal, place mats with numbered circles, and a results grid.
- Hides names, producers and origins on guest sheets and mats in blind mode. The host sheet keeps them.
- Adds up the results: totals, averages and ranks, from scores on a 5, 10, 20 or 100 scale.
- Ships five themes, each with its own type and layout.
- Prints a drinking-responsibly line on wine, beer and whisky sheets.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/tasting-md
/plugin install tasting-md@tasting-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/tasting-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/tasting-md render tasting.json --out tasting.html
```

## Ask your agent

> Plan a blind tasting for six friends on Friday: two flights of three Bordeaux-style reds, scored out of five. Hide the names.

The skill will:

1. Ask for the details it does not have yet: the bottles, the flights and the scale.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show the first sheet in every theme, so you can pick one.
5. Render the pages and open them for you to print.

The skill never invents bottles, producers or prices.

## Themes

| | | |
| --- | --- | --- |
| ![Claret theme](site/shots/claret.jpg) **claret**: cream stock, claret ink, gold hairline | ![Brasserie theme](site/shots/brasserie.jpg) **brasserie**: art-deco menu card | ![Field theme](site/shots/field.jpg) **field**: kraft paper and moss green |
| ![Lab theme](site/shots/lab.jpg) **lab**: sensory-lab score form | ![Pop theme](site/shots/pop.jpg) **pop**: loud party scorecard | |

More in [skills/tasting-md/references/themes.md](skills/tasting-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/tasting-md.mjs <command>`. Elsewhere, use `npx github:isatimur/tasting-md <command>`.

```text
tasting-md validate <tasting.json>
tasting-md render   <tasting.json> [--theme claret|brasserie|field|lab|pop] [--paper a4|letter] [--blind] [--out tasting.html]
tasting-md preview  <tasting.json> [--themes a,b] [--blind] [--out previews.html]
tasting-md pdf      <tasting.html> [--out tasting.pdf]    # only when Playwright is installed
tasting-md themes
```

A document with two flights prints five pages: two guest sheets, the host sheet, the place mats and the results grid.

The input format is in [skills/tasting-md/references/schema.md](skills/tasting-md/references/schema.md) and [schema/tasting-md.schema.json](schema/tasting-md.schema.json). The examples in [examples/](examples/) are fictional.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints the expected pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
