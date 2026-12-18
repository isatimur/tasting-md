---
name: tasting-md
description: "Turn a tasting line-up into print-ready pages: guest tasting sheets with score boxes and note lines for each flight, a host sheet with the item reveal, place mats with numbered circles, and a results grid that adds up totals and averages. One HTML file in A4 or US Letter. Handles wine, coffee, tea, beer, cheese, chocolate and whisky, blind tastings that hide the names, and scoring out of 5, 10, 20 or 100. Use when the user plans a tasting, cupping, flight, blind tasting or score card night."
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/tasting-md/
  repository: https://github.com/isatimur/tasting-md
---

# tasting-md

Turn the user's line-up into a set of printed pages. The output is one HTML file. The user opens it and prints it, or saves it as PDF.

A document with N flights prints N + 3 pages: one guest sheet per flight, the host sheet, the place mats and the results grid.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/tasting-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/tasting-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/tasting-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/tasting-md.mjs`.

## Rules

- **The user's facts only.** Every bottle, producer, origin, date and venue comes from the user. Ask for what is missing. Never invent a producer or a tasting note.
- **Host notes stay with the host.** `notes` print on the host sheet only.
- **Blind means blind.** With `blind: true`, guest sheets and mats show numbers only. Tell the user to keep the host sheet out of sight until the reveal.
- **Drinking responsibly.** Wine, beer and whisky sheets carry a line on it. Leave it in. The user may replace the wording with `responsible`, never remove it.
- **Scores are the guests' own.** Add `guests` with scores only when the user gives you real scores.
- **New files beside theirs.** Write the JSON and HTML as new files next to the user's notes.
- **The user's language.** Write the text in it, and set `lang` so Arabic, Hebrew, Persian and Urdu read right to left.

## Workflow

### 1. Collect the line-up

Ask in one message for what you do not have yet:

- the event name, and optionally the host, date and venue;
- the kind (wine, coffee, tea, beer, cheese, chocolate or whisky);
- the flights, each with a name and its items (item name, and optionally producer, origin and host notes);
- the scoring scale (5, 10, 20 or 100; default 5) and whether the tasting is blind;
- optional note words for the guests, such as aromas.

Limits: 5 flights, 8 items per flight, 20 items in all.

If the user says "no questions", take the defaults: scale 5, not blind, theme `claret`, paper `a4`, no note words. Say which defaults you took.

Done when: you have the event, the kind, and at least one flight with items, or the user chose the defaults.

### 2. Write the JSON

Write `tasting.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md).

```json
{
  "event": "Autumn Claret Evening",
  "kind": "wine",
  "scale": 5,
  "blind": true,
  "words": ["cedar", "plum", "violet"],
  "flights": [
    { "name": "Left bank reds", "items": [
      { "name": "Wine A", "producer": "Producer A", "origin": "Region A", "notes": "Decant first." },
      { "name": "Wine B" }
    ] }
  ],
  "theme": "claret",
  "paper": "a4"
}
```

Items are numbered 1 to N across all flights, in the order you write them.

Done when: `tasting.json` exists and holds only facts the user gave you.

### 3. Validate

```bash
node "ENGINE" validate tasting.json
```

Fix every error and run it again. Read the warnings too.

Done when: validate reports no errors.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render the first guest sheet in every theme and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview tasting.json --out tasting-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

Done when: the user has picked a theme.

### 5. Render and open

```bash
node "ENGINE" render tasting.json --theme claret --paper a4 --out tasting.html
```

Add `--blind` to hide the names whatever the file says. Open `tasting.html`. To print: margins "None", "Background graphics" on, scale 100%. Cut the place mats along the lines.

`node "ENGINE" pdf tasting.html --out tasting.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser.

Done when: `tasting.html` exists, the command printed the page count you expect (flights + 3), and the file is open for the user.

### 6. Add the results (after the tasting)

When the user brings back the scores, add `guests` to the JSON: each guest has a `name` and `scores`, one per item in running order (`null` for a skipped item). Validate and render again. The results grid shows each score, the total and average for every item, the rank, and a total for every taster.

Done when: the results page shows the scores the user gave you, and no others.

## Report back

Tell the user the output path, the theme, the paper, the page count and any warnings. Keep it short.

## Troubleshooting

- **A page looks small.** The text shrinks when a page runs long. Cut the host notes or use fewer items.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.
- **The guest sheet shows names in a blind tasting.** Check `blind` in the file, or add `--blind`.

## Related skills

When the job grows past tasting-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/tasting-md.

- `scoresheet-md`, when the scores need a running leaderboard: `/plugin install scoresheet-md@artifacts`
- `menu-md`, when the evening has a menu alongside the tasting: `/plugin install menu-md@artifacts`
- `invitation-md`, when the guests need invitations: `/plugin install invitation-md@artifacts`
