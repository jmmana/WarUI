import type { CodeViewHost } from './code-view-host.js';

/** Rebuild annotations for the code view. */
export function updateAnnotations(host: CodeViewHost): void {
  host.annByLine = new Map();
  host.annList = [];
  const kinds = new Set(['info', 'note', 'warning', 'deprecated']);
  for (const raw of (host.annotations ?? []).slice(0, 500)) {
    if (!raw || typeof raw !== 'object') continue;
    const line = Math.floor(Number(raw.line));
    if (!Number.isFinite(line) || line < 1 || line > host.rawLines.length)
      continue;
    const len = host.rawLines[line - 1]!.length;
    const start = Math.max(0, Math.floor(Number(raw.column ?? 1)) - 1);
    const end = raw.endColumn
      ? Math.max(start + 1, Math.floor(Number(raw.endColumn)) - 1)
      : len;
    const message = String(raw.message ?? '').slice(0, 500);
    if (!message) continue;
    const kind = kinds.has(raw.kind ?? '') ? raw.kind! : 'info';
    const list = host.annByLine.get(line) ?? [];
    list.push({
      start: Math.min(start, len),
      end: Math.min(end, len),
      message,
      kind,
    });
    host.annByLine.set(line, list);
    host.annList.push({ line, message });
  }
}
