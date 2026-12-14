// Field: a botanical farm-shop card. Warm kraft paper, forest ink, moss accents,
// soft Fraunces headings, Karla text, round score dots and rows set as soft cards.

import { defineTheme } from './base.mjs';

export default defineTheme({
  id: 'field',
  label: 'Field notes',
  mood: 'Kraft paper, forest ink and moss green. Soft Fraunces headings, round score dots, rows like small cards.',
  fonts: ['Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400', 'Karla:ital,wght@0,400;0,600;0,700;1,400'],
  vars: {
    paper: '#ebe1c6',
    ink: '#21392a',
    head: '#2b5a3a',
    accent: '#6f903f',
    rule: '#cdbf98',
    rule2: '#7f8e62',
    mat: 'rgba(255,255,255,.3)',
    hf: '"Fraunces","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif',
    bf: '"Karla","Avenir Next","Segoe UI",sans-serif,"Noto Naskh Arabic","Noto Sans JP"',
    nf: '"Fraunces",Georgia,serif',
    hw: '600',
  },
  extra: `
§{background-image:radial-gradient(rgba(33,57,42,.06) .35mm,transparent .4mm);background-size:2.2mm 2.2mm}
§ .s-top{border-bottom:.9mm solid var(--head)}
§ .s-brand{font-size:2em;font-weight:600;letter-spacing:-.01em}
§ .s-doc{font-weight:700;letter-spacing:.04em}
§ .s-title{font-size:1.65em;font-weight:600}
§ .rows{gap:.55em}
§ .row{border:0;background:rgba(255,255,255,.42);border-radius:1.1em;padding:.7em 1em;column-gap:1em}
§ .num{font-weight:600;font-size:2.1em;color:var(--accent)}
§ .box i{border-radius:50%;background:rgba(255,255,255,.55);border-color:var(--head)}
§ .big-score i{border-radius:.7em;background:rgba(255,255,255,.55)}
§ .words span:not(.lbl){background:var(--accent);color:#fff;border:0;font-weight:600}
§ .tbl th{color:var(--head);border-bottom-width:.6mm;border-bottom-color:var(--head)}
§ .res th,§ .res td{background:rgba(255,255,255,.3)}
§ .circle{background:rgba(255,255,255,.5);border-color:var(--head);border-width:.5mm}
§ .mat{border:0;border-radius:1.4em;background:rgba(255,255,255,.4)}
§ .mat header{border-bottom-style:dotted}
`,
});
