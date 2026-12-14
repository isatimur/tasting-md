// Shared page structure for every theme. A theme gives colours and type as
// variables, plus an `extra` block that changes the layout and the details.
// "§" stands for the theme scope, `.theme-<id>`; every rule is scoped to it.

const STRUCTURE = `
§{background:var(--paper);color:var(--ink);font-family:var(--bf);padding:calc(var(--k)*13mm) calc(var(--k)*14mm) calc(var(--k)*9mm);line-height:1.3}
§ .s-top{flex:none;display:flex;justify-content:space-between;align-items:flex-end;gap:1em;padding-bottom:.55em;border-bottom:.3mm solid var(--accent)}
§ .s-brand{font-family:var(--hf);font-size:2.2em;line-height:1;color:var(--head)}
§ .s-doc{font-size:.95em;text-align:end;color:var(--head)}
§ .s-title-row{flex:none;display:flex;justify-content:space-between;align-items:flex-end;gap:1.2em;margin:1em 0 .5em}
§ .s-titles{min-width:0}
§ .s-title{font-family:var(--hf);font-size:1.7em;line-height:1.05;font-weight:var(--hw,500);color:var(--head)}
§ .s-event{font-size:.85em;opacity:.8;margin-top:.25em}
§ .s-name{flex:0 0 42%;display:flex;align-items:flex-end;gap:.6em}
§ .s-name i{flex:1;border-bottom:.25mm solid var(--ink);height:1.2em}
§ .s-intro{flex:0 1 46%;font-size:.8em;opacity:.8;text-align:end}
§ .lbl{font-size:.68em;letter-spacing:.14em;text-transform:uppercase;opacity:.85}
§ .s-body{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:hidden}
§ .rows{list-style:none;flex:1 1 auto;min-height:0;display:flex;flex-direction:column}
§ .row{flex:1 1 0;min-height:4.6em;max-height:24em;display:grid;grid-template-columns:2.7em minmax(0,1fr) minmax(0,1.4fr);column-gap:1.1em;padding:.7em 0;border-top:.2mm solid var(--rule)}
§ .row:first-child{border-top:0}
§ .num{font-family:var(--nf);font-size:2.3em;line-height:.95;color:var(--head)}
§ .mid{display:flex;flex-direction:column;justify-content:space-between;gap:.5em;min-width:0}
§ .who b{display:block;font-size:1.02em;font-weight:600;line-height:1.15}
§ .who .sub{display:block;font-size:.8em;opacity:.75;margin-top:.15em}
§ .who + .score{margin-top:auto}
§ .boxes{display:flex;flex-wrap:wrap;gap:.3em .35em;margin-top:.3em}
§ .box{display:inline-flex;flex-direction:column;align-items:center;gap:.15em;font-size:.65em}
§ .box i{display:block;width:2em;height:2em;border:.25mm solid var(--ink)}
§ .box u{text-decoration:none;opacity:.6;font-size:.9em}
§ .big-score{display:flex;align-items:flex-end;gap:.4em;margin-top:.3em}
§ .big-score i{display:block;width:5.2em;height:2.5em;border:.3mm solid var(--ink)}
§ .big-score u{text-decoration:none;font-size:1.05em;opacity:.8}
§ .notes{display:flex;flex-direction:column;min-width:0}
§ .nl{flex:1;display:block;min-height:1.2em;background-image:repeating-linear-gradient(to bottom,transparent 0,transparent calc(2.2em - .32mm),var(--rule2) calc(2.2em - .32mm),var(--rule2) 2.2em);background-position:0 .3em;background-clip:content-box}
§ .words{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:.35em .5em;padding-top:.8em;border-top:.2mm solid var(--rule);font-size:.8em}
§ .words .lbl{margin-inline-end:.4em}
§ .words span:not(.lbl){border:.2mm solid var(--rule2);padding:.08em .65em;border-radius:1em}
§ .s-foot{flex:none;display:flex;justify-content:space-between;gap:1.5em;margin-top:.9em;padding-top:.5em;border-top:.2mm solid var(--rule);font-size:.7em;opacity:.85}
§ .s-meta{white-space:nowrap}
§ .tbl{width:100%;border-collapse:collapse;font-size:.88em}
§ .tbl th{font-size:.72em;letter-spacing:.1em;text-transform:uppercase;text-align:start;font-weight:600;padding:.4em .5em;border-bottom:.35mm solid var(--accent)}
§ .tbl td{padding:.55em .5em;border-bottom:.2mm solid var(--rule);vertical-align:top}
§ .tbl .c-n{width:2.4em;font-family:var(--nf);font-size:1.15em;color:var(--head)}
§ .tbl .fl-h th{padding-top:1.1em;font-size:.8em;color:var(--head);border-bottom:.2mm solid var(--rule2)}
§ .tbl .c-notes{opacity:.85}
§ .res{table-layout:fixed;font-size:.84em}
§ .res .c-n{width:2.2em}
§ .res .c-name{width:12em}
§ .res .c-t,§ .res .c-a,§ .res .c-r{width:4.6em;text-align:center;white-space:nowrap}
§ .res td{height:3.1em;padding:.2em .3em;border:.2mm solid var(--rule2)}
§ .res th{border:.2mm solid var(--rule2);border-bottom:.35mm solid var(--accent)}
§ .res .c-g{height:6.5em;vertical-align:bottom;padding:.3em 0}
§ .res .c-g span{display:block;writing-mode:vertical-rl;transform:rotate(180deg);margin:0 auto;max-height:6em;overflow:hidden;font-size:1.1em;letter-spacing:0;text-transform:none;font-weight:500}
§ .res .c-s,§ .res .c-t,§ .res .c-a,§ .res .c-r{text-align:center;font-variant-numeric:tabular-nums}
§ .res .c-a{font-weight:700;color:var(--head)}
§ .res .gt td{font-weight:600;border-top:.35mm solid var(--accent)}
§ .mats{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:1.1em}
§ .mat{flex:0 1 19em;min-height:0;display:flex;flex-direction:column;padding:.8em 1.2em .6em;border:.25mm dashed var(--rule2);background:var(--mat)}
§ .mat header{flex:none;display:flex;justify-content:space-between;gap:1em;font-size:.85em;padding-bottom:.4em;border-bottom:.3mm solid var(--accent)}
§ .mat-kind{font-family:var(--hf);color:var(--head);font-size:1.1em}
§ .mat-flight{text-align:end;opacity:.85}
§ .circles{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:space-evenly;gap:.4em}
§ .cw{flex:0 1 auto;width:min(calc(100% / var(--n) - .5em),11em);display:flex;flex-direction:column;align-items:center;gap:.35em;min-width:0}
§ .circle{display:block;position:relative;width:100%;aspect-ratio:1;border:.3mm solid var(--head);border-radius:50%}
§ .circle b{position:absolute;inset-inline-start:50%;top:.35em;transform:translateX(-50%);font-family:var(--nf);font-size:1.3em;font-weight:500;color:var(--head);opacity:.55}
§ .cw em{font-size:.7em;font-style:normal;text-align:center;line-height:1.15;opacity:.85}
`;

/** Build a theme object. `vars` are CSS custom properties; `extra` is scoped CSS with "§". */
export function defineTheme({ id, label, mood, fonts, vars, extra = '' }) {
  const scope = `.theme-${id}`;
  const varBlock = Object.entries(vars)
    .map(([k, v]) => `--${k}:${v}`)
    .join(';');
  const css = (`§{${varBlock}}` + STRUCTURE + extra).replaceAll('§', scope).trim();
  return { id, label, mood, fonts, css };
}
