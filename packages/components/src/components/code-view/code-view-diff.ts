import type { CodeViewHost } from './code-view-host.js';
import { applyScrollToLine } from './code-view-navigation.js';
import { formatCodeView } from './code-view-messages.js';

/** Shows the original against the formatted text with a token check; false when SQL formatting is not available. */
export function applyFormatDiff(host: CodeViewHost): boolean {
  if (host.langDef.family !== 'sql') return false;
  host.formatDiff = true;
  return true;
}

/** Hunk starts for the code view. */
export function getHunkStarts(host: CodeViewHost): number[] {
  const out: number[] = [];
  (host.diffRows ?? []).forEach((r, i) => {
    if (
      r.kind !== 'same' &&
      (i === 0 || host.diffRows![i - 1]!.kind === 'same')
    )
      out.push(i);
  });
  return out;
}

/** Moves to the next change (wraps); expands a collapsed run that hides it. */
export function applyNextChange(host: CodeViewHost): boolean {
  return applyChangeStep(host, 1);
}

/** Previous change for the code view. */
export function applyPreviousChange(host: CodeViewHost): boolean {
  return applyChangeStep(host, -1);
}

/** Step change for the code view. */
export function applyChangeStep(host: CodeViewHost, delta: number): boolean {
  const hunks = getHunkStarts(host);
  if (!hunks.length) return false;
  const n = hunks.length;
  host.hunkAt =
    host.hunkAt < 0
      ? delta > 0
        ? 0
        : n - 1
      : (((host.hunkAt + delta) % n) + n) % n;
  const row = hunks[host.hunkAt]!;
  const gap = getDiffGapOf(host, row);
  if (gap !== undefined) host._diffOpen = new Set([...host._diffOpen, gap]);
  host.live.announce(
    formatCodeView(host.msg.matchPosition, { i: host.hunkAt + 1, n }),
  );
  void host.updateComplete.then(() => applyScrollToLine(host, row + 1));
  return true;
}

/** Start of the collapsed unchanged run that hides row `i`, if any. */
export function getDiffGapOf(
  host: CodeViewHost,
  i: number,
): number | undefined {
  return getDiffGaps(host).find((g) => i >= g.start && i < g.end)?.start;
}

/** Unchanged runs longer than the context on both sides (CODEV-A24-F07). */
export function getDiffGaps(
  host: CodeViewHost,
): { start: number; end: number }[] {
  const rows = host.diffRows;
  const ctx = Math.floor(Number(host.diffContext)) || 0;
  if (!rows || ctx <= 0) return [];
  const out: { start: number; end: number }[] = [];
  let i = 0;
  while (i < rows.length) {
    if (rows[i]!.kind !== 'same') {
      i++;
      continue;
    }
    let j = i;
    while (j < rows.length && rows[j]!.kind === 'same') j++;
    const start = i === 0 ? i : i + ctx;
    const end = j === rows.length ? j : j - ctx;
    if (end - start >= 2 && !host._diffOpen.has(start))
      out.push({ start, end });
    i = j;
  }
  return out;
}
