export interface GridSsrOptions {
  readonly initialRows: readonly Readonly<Record<string, unknown>>[];
  readonly idPrefix: string;
}

/** Hydration-safe ids: derived from the prefix and a counter, never random. */
export function gridHydrationId(prefix: string, index: number): string {
  return `${prefix}-${index}`;
}

/** Server HTML with correct ARIA roles and row counts. */
export function gridRenderServerHtml(
  opts: GridSsrOptions,
  columns: readonly string[],
): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rows = opts.initialRows
    .map(
      (r, i) =>
        `<div role="row" aria-rowindex="${i + 2}" id="${gridHydrationId(opts.idPrefix, i)}">${columns.map((c) => `<div role="gridcell">${esc(typeof r[c] === 'string' || typeof r[c] === 'number' ? String(r[c]) : '')}</div>`).join('')}</div>`,
    )
    .join('');
  return `<div role="grid" aria-rowcount="${opts.initialRows.length + 1}" aria-colcount="${columns.length}">${rows}</div>`;
}

/** Serialized state handoff: the client reuses the server's data. */
export function gridSerializeHandoff(opts: GridSsrOptions): string {
  return JSON.stringify({
    v: 1,
    rows: opts.initialRows,
    idPrefix: opts.idPrefix,
  });
}

export function gridReadHandoff(json: string): GridSsrOptions {
  const parsed = JSON.parse(json) as {
    rows: Readonly<Record<string, unknown>>[];
    idPrefix: string;
  };
  return { initialRows: parsed.rows, idPrefix: parsed.idPrefix };
}

/** Hydration mismatch check: server and client render the same markup. */
export function gridHydrationMatches(server: string, client: string): boolean {
  return server === client;
}
