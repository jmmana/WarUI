// Pure helpers for scripts/size.mjs: budgets, table formatting, PROGRESS.md section.
export const START = '<!-- size-table:start -->';
export const END = '<!-- size-table:end -->';
export const HEADROOM = 1.15;

export const toKb = (bytes) => bytes / 1024;
export const fmtKb = (kb) => kb.toFixed(1);

export function budgetFor(sizeBytes) {
  return Math.ceil(toKb(sizeBytes) * HEADROOM * 10) / 10;
}

export function compare(entry, bytes, budgets) {
  const b = budgets[entry];
  if (!b || typeof b.budget !== 'number') {
    return { entry, bytes, budget: undefined, status: 'none', enforce: false };
  }
  const status = toKb(bytes) > b.budget ? 'over' : 'ok';
  return {
    entry,
    bytes,
    budget: b.budget,
    status,
    enforce: b.enforce === true,
  };
}

export function failing(rows) {
  return rows.filter((r) => r.enforce && r.status === 'over');
}

export function sortRows(rows) {
  return [...rows].sort(
    (a, b) => b.bytes - a.bytes || a.entry.localeCompare(b.entry),
  );
}

export function formatTable(rows) {
  const lines = [
    '| Entry | gzip KB | Budget KB | Status |',
    '| --- | ---: | ---: | --- |',
  ];
  for (const r of sortRows(rows)) {
    lines.push(
      `| ${r.entry} | ${fmtKb(toKb(r.bytes))} | ${r.budget === undefined ? '-' : fmtKb(r.budget)} | ${r.status} |`,
    );
  }
  return lines.join('\n');
}

export function replaceSection(text, body, start = START, end = END) {
  const block = `${start}\n${body}\n${end}`;
  const s = text.indexOf(start);
  const e = text.indexOf(end);
  if (s === -1 || e === -1 || e < s) {
    return `${text.replace(/\s*$/, '')}\n\n${block}\n`;
  }
  return text.slice(0, s) + block + text.slice(e + end.length);
}
