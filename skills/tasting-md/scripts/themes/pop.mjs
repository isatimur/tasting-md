// Pop: a loud party scorecard. Lilac paper, ink-blue outlines, lime number discs,
// heavy Bricolage Grotesque headings and DM Sans text.

import { defineTheme } from './base.mjs';

export default defineTheme({
  id: 'pop',
  label: 'Pop-up party',
  mood: 'A loud party scorecard: lilac paper, thick ink-blue outlines, lime number discs, heavy rounded type.',
  fonts: ['Bricolage+Grotesque:opsz,wght@12..96,400;12..96,700;12..96,800', 'DM+Sans:ital,wght@0,400;0,500;0,700;1,400'],
  vars: {
    paper: '#ece6ff',
    ink: '#1c1666',
    head: '#1c1666',
    accent: '#1c1666',
    rule: '#c9bff0',
    rule2: '#8f84d6',
    mat: '#ffffff',
    lime: '#c8f53a',
    hf: '"Bricolage Grotesque","Arial Rounded MT Bold","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif',
    bf: '"DM Sans","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif',
    nf: '"Bricolage Grotesque","Helvetica Neue",Arial,sans-serif',
    hw: '800',
  },
  extra: `
§ .s-top{border-bottom:1.1mm solid var(--ink);padding-bottom:.4em}
§ .s-brand{font-size:2.5em;font-weight:800;letter-spacing:-.03em}
§ .s-doc{font-weight:700;background:var(--lime);border:.4mm solid var(--ink);border-radius:2em;padding:.25em .9em}
§ .s-title{font-size:2em;font-weight:800;letter-spacing:-.025em}
§ .s-event{font-weight:500;opacity:.9}
§ .rows{gap:.6em}
§ .row{border:.5mm solid var(--ink);border-radius:1.1em;background:#fff;padding:.7em .9em;box-shadow:.9mm .9mm 0 var(--ink)}
§ .num{font-weight:800;font-size:1.7em;background:var(--lime);border:.5mm solid var(--ink);border-radius:50%;width:1.6em;height:1.6em;display:grid;place-items:center;line-height:1;align-self:start;padding-top:.05em}
§ .lbl{font-weight:700;letter-spacing:.1em}
§ .who b{font-weight:700}
§ .box i{border-width:.45mm;border-radius:.45em;background:var(--paper)}
§ .big-score i{border-width:.45mm;border-radius:.6em;background:var(--paper)}
§ .words span:not(.lbl){background:var(--lime);border:.35mm solid var(--ink);font-weight:700}
§ .tbl th{font-weight:800;border-bottom-width:.7mm}
§ .res th,§ .res td{background:#fff;border-color:var(--rule2)}
§ .res .c-a{background:var(--lime)}
§ .circle{background:#fff;border-width:.6mm;box-shadow:.9mm .9mm 0 var(--ink)}
§ .circle b{opacity:1;font-weight:800;top:50%;transform:translate(-50%,-50%);font-size:1.7em}
§ .mat{border:.5mm solid var(--ink);border-radius:1.2em;background:#fff}
§ .mat-kind{font-weight:800}
`,
});
