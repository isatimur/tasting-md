# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-14

First release.

### Added

- Agent skill `tasting-md` for Claude Code, Cursor, Codex and other agents. The skill asks for the line-up, writes a JSON file, validates it, shows theme previews and renders the pages.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- One guest sheet per flight, a host sheet with the reveal, place mats with numbered circles and a results grid with totals, averages and ranks.
- Blind mode (`blind` or `--blind`) that hides names, producers and origins on guest sheets and mats.
- Scoring scales of 5, 10, 20 and 100. A drinking-responsibly line on wine, beer and whisky sheets.
- Print-ready HTML for A4 and US Letter.
- Five themes: `claret`, `brasserie`, `field`, `lab` and `pop`.
- Five fictional examples, one in Arabic and two without alcohol.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.
