// Tasting facts shared by the validator and the renderer: kinds, scales,
// the flat item list, and the score totals and averages for the results sheet.

export const KINDS = ['wine', 'coffee', 'tea', 'beer', 'cheese', 'chocolate', 'whisky'];
export const ALCOHOL_KINDS = ['wine', 'beer', 'whisky'];
export const SCALES = [5, 10, 20, 100];
export const DEFAULT_SCALE = 5;
export const DEFAULT_GUEST_ROWS = 8;
export const MAX_GUESTS = 12;
export const MAX_FLIGHTS = 5;
export const MAX_ITEMS_PER_FLIGHT = 8;
export const MAX_ITEMS = 20;

export const KIND_LABEL = {
  wine: 'Wine tasting',
  coffee: 'Coffee cupping',
  tea: 'Tea tasting',
  beer: 'Beer tasting',
  cheese: 'Cheese tasting',
  chocolate: 'Chocolate tasting',
  whisky: 'Whisky tasting',
};

export const DEFAULT_RESPONSIBLE = 'Please drink responsibly. Sip, spit or share, and never drive after a tasting.';

/** The responsible-drinking line: the host's own text, or the default for wine, beer and whisky. */
export function responsibleLine(doc) {
  if (typeof doc.responsible === 'string' && doc.responsible.trim()) return doc.responsible.trim();
  return ALCOHOL_KINDS.includes(doc.kind) ? DEFAULT_RESPONSIBLE : '';
}

/** Every item in running order, numbered from 1 across all flights. */
export function flatItems(doc) {
  const out = [];
  (doc.flights || []).forEach((flight, fi) => {
    for (const item of flight.items || []) out.push({ ...item, n: out.length + 1, fi, flight: flight.name });
  });
  return out;
}

/** Up to two decimals, no trailing zeros: 4.5, 3.25, 4. */
export function formatNum(x) {
  return String(Number(x.toFixed(2)));
}

const isScore = (v) => typeof v === 'number' && Number.isFinite(v);

/**
 * Totals and averages for the results sheet.
 * Returns null when the document has no guests. Otherwise:
 *   items:  [{ n, total, count, avg, rank }]  one per item, in order
 *   guests: [{ name, total, count }]          one per guest
 * A missing score (null or absent) is skipped, not counted as zero.
 * Rank 1 is the highest average; equal averages share a rank.
 */
export function summarize(doc) {
  if (!Array.isArray(doc.guests) || !doc.guests.length) return null;
  const items = flatItems(doc);
  const rows = items.map((item, i) => {
    const scores = doc.guests.map((g) => (g.scores || [])[i]).filter(isScore);
    const total = scores.reduce((a, b) => a + b, 0);
    return { n: item.n, total, count: scores.length, avg: scores.length ? total / scores.length : null };
  });
  const avgs = rows.map((r) => r.avg).filter((a) => a !== null);
  for (const r of rows) r.rank = r.avg === null ? null : 1 + avgs.filter((a) => a > r.avg + 1e-9).length;
  const guests = doc.guests.map((g) => {
    const scores = (g.scores || []).slice(0, items.length).filter(isScore);
    return { name: g.name, total: scores.reduce((a, b) => a + b, 0), count: scores.length };
  });
  return { items: rows, guests };
}
