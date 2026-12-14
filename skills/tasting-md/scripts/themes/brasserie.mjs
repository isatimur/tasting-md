// Brasserie: art-deco menu card. Ivory paper, bottle-green ink, brass rules,
// tall Poiret One capitals and Josefin Sans, with a centred header.

import { defineTheme } from './base.mjs';

export default defineTheme({
  id: 'brasserie',
  label: 'Brasserie deco',
  mood: 'Art-deco menu card: ivory, bottle green and brass, spaced capitals, a centred header.',
  fonts: ['Poiret+One', 'Josefin+Sans:wght@300;400;600'],
  vars: {
    paper: '#f6f0e0',
    ink: '#13281f',
    head: '#13281f',
    accent: '#b3913f',
    rule: '#d9ccab',
    rule2: '#8e8a6b',
    mat: 'rgba(179,145,63,.07)',
    hf: '"Poiret One","Josefin Sans","Avenir Next",Futura,"Noto Naskh Arabic","Noto Sans JP",sans-serif',
    bf: '"Josefin Sans","Avenir Next",Futura,"Noto Naskh Arabic","Noto Sans JP",sans-serif',
    nf: '"Poiret One","Josefin Sans",sans-serif',
    hw: '400',
  },
  extra: `
§{border:calc(var(--k)*1.4mm) solid var(--paper);outline:.35mm solid var(--accent);outline-offset:calc(var(--k)*-4.4mm)}
§ .s-top{flex-direction:column;align-items:center;gap:.5em;text-align:center;border-bottom:.3mm solid var(--accent);padding-bottom:.9em}
§ .s-brand{font-size:2.5em;text-transform:uppercase;letter-spacing:.22em;padding-inline-start:.22em}
§ .s-doc{font-size:.75em;letter-spacing:.3em;text-transform:uppercase;text-align:center;font-weight:600}
§ .s-title-row{margin-top:1.2em}
§ .s-title{font-size:1.9em;text-transform:uppercase;letter-spacing:.12em}
§ .s-event{letter-spacing:.14em;text-transform:uppercase;font-size:.7em;font-weight:600}
§ .num{font-size:2.5em;font-weight:400}
§ .row{border-top:.2mm solid var(--accent)}
§ .lbl{font-weight:600;letter-spacing:.22em;font-size:.6em}
§ .box i{border-width:.3mm;transform:rotate(45deg) scale(.78);margin:.15em .05em}
§ .box u{font-size:.85em;margin-top:.1em}
§ .words span:not(.lbl){border-radius:0;border-color:var(--accent);text-transform:uppercase;letter-spacing:.1em;font-size:.88em}
§ .tbl th{font-weight:600;letter-spacing:.2em}
§ .circle{box-shadow:inset 0 0 0 .9mm var(--paper),inset 0 0 0 1.1mm var(--accent)}
§ .mat{border-style:solid;border-color:var(--accent);border-width:.3mm}
§ .mat-kind{letter-spacing:.14em;text-transform:uppercase;font-size:1em}
`,
});
