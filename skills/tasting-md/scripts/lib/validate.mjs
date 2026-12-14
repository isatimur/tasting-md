// Validate a tasting document. Zero dependencies: this mirrors schema/tasting-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { charCount } from './text.mjs';
import { KINDS, SCALES, MAX_GUESTS, MAX_FLIGHTS, MAX_ITEMS_PER_FLIGHT, MAX_ITEMS } from './results.mjs';

export const LIMITS = { event: 80, host: 60, date: 40, venue: 80, responsible: 160 };
export const ITEM_LIMITS = { name: 70, producer: 60, origin: 60, notes: 240 };
export const FLIGHT_NAME_LIMIT = 60;
export const WORD_LIMIT = 24;
export const MAX_WORDS = 24;
export const GUEST_NAME_LIMIT = 40;
export const REQUIRED = ['event', 'kind', 'flights'];
const FIELDS = ['$schema', 'event', 'host', 'date', 'venue', 'kind', 'scale', 'blind', 'words', 'responsible', 'flights', 'guests', 'guestRows', 'theme', 'paper', 'lang'];
const ITEM_FIELDS = ['name', 'producer', 'origin', 'notes'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

function checkText(errors, where, value, max, required = false) {
  if (typeof value !== 'string' || (required && value.trim() === '')) {
    errors.push(`${where} ${required ? 'is required and ' : ''}must be ${required ? 'non-empty ' : ''}text`);
  } else if (charCount(value) > max) {
    errors.push(`${where} has ${charCount(value)} characters; the limit is ${max}`);
  }
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  for (const key of REQUIRED) {
    if (doc[key] === undefined) errors.push(`"${key}" is required`);
  }
  if (doc.event !== undefined) checkText(errors, '"event"', doc.event, LIMITS.event, true);
  for (const key of ['host', 'date', 'venue', 'responsible']) {
    if (doc[key] !== undefined) checkText(errors, `"${key}"`, doc[key], LIMITS[key]);
  }
  for (const key of ['$schema', 'theme', 'paper', 'lang']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  if (doc.kind !== undefined && !KINDS.includes(doc.kind)) errors.push(`"kind" is ${JSON.stringify(doc.kind)}; use one of: ${KINDS.join(', ')}`);
  if (doc.scale !== undefined && !SCALES.includes(doc.scale)) errors.push(`"scale" is ${JSON.stringify(doc.scale)}; use one of: ${SCALES.join(', ')}`);
  if (doc.blind !== undefined && typeof doc.blind !== 'boolean') errors.push('"blind" must be true or false');
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);

  if (doc.words !== undefined) {
    if (!Array.isArray(doc.words)) errors.push('"words" must be a list of short words');
    else {
      if (doc.words.length > MAX_WORDS) errors.push(`"words" has ${doc.words.length} entries; the limit is ${MAX_WORDS}`);
      doc.words.forEach((w, i) => checkText(errors, `"words[${i}]"`, w, WORD_LIMIT, true));
    }
  }

  let total = 0;
  if (doc.flights !== undefined) {
    if (!Array.isArray(doc.flights) || doc.flights.length === 0) errors.push('"flights" must be a list with at least one flight');
    else {
      if (doc.flights.length > MAX_FLIGHTS) errors.push(`"flights" has ${doc.flights.length} flights; the limit is ${MAX_FLIGHTS}`);
      doc.flights.forEach((f, fi) => {
        const at = `flights[${fi}]`;
        if (!isObj(f)) return void errors.push(`"${at}" must be an object with a name and items`);
        for (const key of Object.keys(f)) if (!['name', 'items'].includes(key)) errors.push(`unknown field "${at}.${key}" (allowed: name, items)`);
        checkText(errors, `"${at}.name"`, f.name, FLIGHT_NAME_LIMIT, true);
        if (!Array.isArray(f.items) || f.items.length === 0) return void errors.push(`"${at}.items" must be a list with at least one item`);
        if (f.items.length > MAX_ITEMS_PER_FLIGHT) errors.push(`"${at}.items" has ${f.items.length} items; the limit is ${MAX_ITEMS_PER_FLIGHT}`);
        total += f.items.length;
        f.items.forEach((item, ii) => {
          const iat = `${at}.items[${ii}]`;
          if (!isObj(item)) return void errors.push(`"${iat}" must be an object`);
          for (const key of Object.keys(item)) if (!ITEM_FIELDS.includes(key)) errors.push(`unknown field "${iat}.${key}" (allowed: ${ITEM_FIELDS.join(', ')})`);
          checkText(errors, `"${iat}.name"`, item.name, ITEM_LIMITS.name, true);
          for (const key of ['producer', 'origin', 'notes']) if (item[key] !== undefined) checkText(errors, `"${iat}.${key}"`, item[key], ITEM_LIMITS[key]);
        });
      });
      if (total > MAX_ITEMS) errors.push(`the flights hold ${total} items; the limit is ${MAX_ITEMS} so the results grid fits one page`);
    }
  }

  if (doc.guestRows !== undefined && !(Number.isInteger(doc.guestRows) && doc.guestRows >= 1 && doc.guestRows <= MAX_GUESTS)) {
    errors.push(`"guestRows" must be a whole number from 1 to ${MAX_GUESTS}`);
  }
  if (doc.guests !== undefined) {
    const max = SCALES.includes(doc.scale) ? doc.scale : 5;
    if (!Array.isArray(doc.guests)) errors.push('"guests" must be a list of { name, scores }');
    else {
      if (doc.guests.length > MAX_GUESTS) errors.push(`"guests" has ${doc.guests.length} guests; the limit is ${MAX_GUESTS}`);
      doc.guests.forEach((g, gi) => {
        const at = `guests[${gi}]`;
        if (!isObj(g)) return void errors.push(`"${at}" must be an object with a name and scores`);
        for (const key of Object.keys(g)) if (!['name', 'scores'].includes(key)) errors.push(`unknown field "${at}.${key}" (allowed: name, scores)`);
        checkText(errors, `"${at}.name"`, g.name, GUEST_NAME_LIMIT, true);
        if (g.scores === undefined) return;
        if (!Array.isArray(g.scores)) return void errors.push(`"${at}.scores" must be a list of numbers, one per item in order`);
        if (g.scores.length > total && total > 0) errors.push(`"${at}.scores" has ${g.scores.length} scores for ${total} items`);
        g.scores.forEach((s, si) => {
          if (s !== null && !(typeof s === 'number' && Number.isFinite(s) && s >= 0 && s <= max)) errors.push(`"${at}.scores[${si}]" is ${JSON.stringify(s)}; use a number from 0 to ${max}, or null`);
        });
      });
    }
  }

  if (doc.guests !== undefined && doc.guestRows !== undefined) warnings.push('"guestRows" only matters without "guests"; the grid has one column per guest.');
  return { errors, warnings };
}
