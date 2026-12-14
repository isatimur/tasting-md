// Claret: the cellar-door classic. Cream card stock, claret ink, a gold hairline,
// Cormorant italics for the headings and Newsreader for the text.

import { defineTheme } from './base.mjs';

export default defineTheme({
  id: 'claret',
  label: 'Claret cellar',
  mood: 'Cream card stock, claret ink and a gold hairline. Italic Cormorant headings, a quiet wine-list feel.',
  fonts: ['Cormorant+Garamond:ital,wght@0,500;0,600;1,400;1,500;1,600', 'Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400'],
  vars: {
    paper: '#f4ebda',
    ink: '#3b121b',
    head: '#5b1424',
    accent: '#b08a4a',
    rule: '#dccaa6',
    rule2: '#a98e63',
    mat: 'rgba(255,255,255,.28)',
    hf: '"Cormorant Garamond","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif',
    bf: '"Newsreader","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif',
    nf: '"Cormorant Garamond",Georgia,serif',
  },
  extra: `
§{background-image:radial-gradient(120% 90% at 20% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 60%),radial-gradient(90% 70% at 100% 100%,rgba(176,138,74,.14),rgba(176,138,74,0) 70%)}
§ .s-top{border-bottom:.35mm solid var(--accent);box-shadow:0 .9mm 0 -.55mm var(--paper),0 1.05mm 0 -.55mm var(--accent)}
§ .s-brand{font-style:italic;font-weight:500;font-size:2.6em;letter-spacing:-.005em}
§ .s-doc{font-style:italic;font-size:1.05em}
§ .s-title{font-style:italic;font-weight:500;font-size:1.95em}
§ .num{font-style:italic;font-weight:500;font-size:2.7em}
§ .lbl{font-style:italic;letter-spacing:.04em;text-transform:none;font-size:.82em;opacity:.8}
§ .box i{background:rgba(255,255,255,.35);border-color:var(--head)}
§ .words span:not(.lbl){font-style:italic;border-color:var(--accent)}
§ .tbl th{font-style:italic;text-transform:none;letter-spacing:.03em;font-size:.82em;white-space:nowrap}
§ .circle{background:rgba(255,255,255,.3)}
§ .mat{border-style:solid;border-color:var(--accent);border-width:.2mm}
`,
});
