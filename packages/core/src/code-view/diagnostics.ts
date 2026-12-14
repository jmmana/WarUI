export type DiagnosticSeverity = 'error' | 'warning' | 'info';

/** A problem marker. Lines and columns are 1-based; `endColumn` is exclusive (CODEV-A17-F01). */
export interface CodeDiagnostic {
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  severity: DiagnosticSeverity;
  message: string;
  code?: string;
  source?: string;
}

export interface DiagnosticSummary {
  errors: number;
  warnings: number;
  infos: number;
  total: number;
}

const severities: ReadonlySet<string> = new Set(['error', 'warning', 'info']);
const severityRank: Record<DiagnosticSeverity, number> = {
  error: 0,
  warning: 1,
  info: 2,
};

/**
 * Validates markers coming from a host or a `validator` plugin (CODEV-A12-F05): drops malformed
 * entries, clamps positions to the text, truncates long strings. The result is plain data, rendered as text.
 */
export function normalizeDiagnostics(
  input: unknown,
  lines: readonly string[],
  max = 500,
): CodeDiagnostic[] {
  if (!Array.isArray(input)) return [];
  const out: CodeDiagnostic[] = [];
  for (const raw of input.slice(0, max) as unknown[]) {
    if (!raw || typeof raw !== 'object') continue;
    const d = raw as Record<string, unknown>;
    const line = Math.floor(Number(d.line));
    const column = Math.floor(Number(d.column ?? 1));
    if (!Number.isFinite(line) || line < 1 || line > lines.length) continue;
    const text = lines[line - 1] ?? '';
    const col = Math.max(
      1,
      Math.min(Number.isFinite(column) ? column : 1, text.length + 1),
    );
    const endLine =
      d.endLine === undefined
        ? line
        : Math.max(
            line,
            Math.min(Math.floor(Number(d.endLine)) || line, lines.length),
          );
    const endText = lines[endLine - 1] ?? '';
    const rawEnd = Math.floor(Number(d.endColumn));
    const endColumn = Number.isFinite(rawEnd)
      ? Math.max(
          endLine === line ? col : 1,
          Math.min(rawEnd, endText.length + 1),
        )
      : endLine === line
        ? Math.min(col + 1, text.length + 1)
        : endText.length + 1;
    const severity = severities.has(String(d.severity))
      ? (d.severity as DiagnosticSeverity)
      : 'error';
    out.push({
      line,
      column: col,
      endLine,
      endColumn,
      severity,
      message: asText(d.message).slice(0, 500),
      ...(d.code !== undefined ? { code: asText(d.code).slice(0, 64) } : {}),
      ...(d.source !== undefined
        ? { source: asText(d.source).slice(0, 64) }
        : {}),
    });
  }
  return sortDiagnostics(out);
}

export function sortDiagnostics(
  list: readonly CodeDiagnostic[],
): CodeDiagnostic[] {
  return [...list].sort(
    (a, b) =>
      a.line - b.line ||
      a.column - b.column ||
      severityRank[a.severity] - severityRank[b.severity],
  );
}

export function summarizeDiagnostics(
  list: readonly CodeDiagnostic[],
): DiagnosticSummary {
  const s = { errors: 0, warnings: 0, infos: 0, total: list.length };
  for (const d of list)
    if (d.severity === 'error') s.errors++;
    else if (d.severity === 'warning') s.warnings++;
    else s.infos++;
  return s;
}

function asText(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : '';
}
