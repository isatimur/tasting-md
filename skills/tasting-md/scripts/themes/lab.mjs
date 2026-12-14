// Lab: the cupping protocol. White sheet, teal grid, IBM Plex Mono for labels and
// numbers, IBM Plex Sans for names. Every row is a ruled cell, like a score form.

import { defineTheme } from './base.mjs';

export default defineTheme({
  id: 'lab',
  label: 'Cupping lab',
  mood: 'A sensory-lab score form: white, teal grid, monospaced labels, every row a ruled cell.',
  fonts: ['IBM+Plex+Mono:wght@400;500;600', 'IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400'],
  vars: {
    paper: '#fbfdfd',
    ink: '#0e2631',
    head: '#0a6a72',
    accent: '#0a8a90',
    rule: '#c3d8db',
    rule2: '#7fa6ab',
    mat: 'rgba(10,138,144,.05)',
    hf: '"IBM Plex Mono","SF Mono",ui-monospace,Menlo,"Noto Sans Arabic","Noto Sans JP",monospace',
    bf: '"IBM Plex Sans","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif',
    nf: '"IBM Plex Mono",ui-monospace,monospace',
    hw: '500',
  },
  extra: `
§{background-image:linear-gradient(rgba(10,138,144,.07) .2mm,transparent .2mm),linear-gradient(90deg,rgba(10,138,144,.07) .2mm,transparent .2mm);background-size:5mm 5mm}
§ .s-top{border-bottom:.6mm solid var(--head);padding-bottom:.4em}
§ .s-brand{font-size:1.5em;text-transform:uppercase;letter-spacing:.06em;font-weight:600}
§ .s-doc{font-family:var(--hf);font-size:.8em;text-transform:uppercase;letter-spacing:.08em}
§ .s-title{font-size:1.55em;font-weight:500;letter-spacing:-.01em}
§ .s-event{font-family:var(--hf);font-size:.75em}
§ .lbl{font-family:var(--hf);font-size:.62em;letter-spacing:.06em}
§ .rows{border:.3mm solid var(--head);background:var(--paper)}
§ .row{border-top:.3mm solid var(--head);padding:.6em .8em;column-gap:.9em}
§ .row:first-child{border-top:0}
§ .num{font-weight:500;font-size:2em;border:.3mm solid var(--head);width:1.4em;height:1.4em;display:grid;place-items:center;line-height:1;align-self:start;padding-top:.05em}
§ .box i{border-radius:0;border-color:var(--head)}
§ .box u{font-family:var(--hf)}
§ .words{background:var(--paper);padding:.6em .8em;border:.3mm solid var(--head);border-top:0}
§ .words span:not(.lbl){border-radius:0;font-family:var(--hf);font-size:.9em;border-color:var(--head)}
§ .tbl th{font-family:var(--hf);color:var(--head)}
§ .tbl .c-n{font-family:var(--hf)}
§ .res th,§ .res td{background:var(--paper)}
§ .circle{border-width:.4mm;border-color:var(--head)}
§ .mat{border:.3mm solid var(--head)}
§ .mat-kind{font-size:.95em}
`,
});
