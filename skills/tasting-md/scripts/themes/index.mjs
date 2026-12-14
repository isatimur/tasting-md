// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import claret from './claret.mjs';
import brasserie from './brasserie.mjs';
import field from './field.mjs';
import lab from './lab.mjs';
import pop from './pop.mjs';

export const THEMES = Object.fromEntries([claret, brasserie, field, lab, pop].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'claret';
