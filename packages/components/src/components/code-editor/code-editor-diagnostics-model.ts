/** Turns the diagnostics of the application into marks and moves between them. */
import {
  normalizeDiagnostics,
  type CodeDiagnostic,
} from '@warlockcode/warui-core/code-view';
import type { CodeEditorHost, EditorMark } from './code-editor-bridge.js';
import { getOffset } from './code-editor-position.js';

/** The valid diagnostics of the text, in reading order. */
export function getDiagnostics(host: CodeEditorHost): CodeDiagnostic[] {
  const text = String(host.value ?? '').replace(/\r\n?/g, '\n');
  return normalizeDiagnostics(host.diagnostics, text.split('\n'));
}

/** One mark for each line a diagnostic touches. */
export function getDiagnosticMarks(
  list: readonly CodeDiagnostic[],
  lines: readonly string[],
): EditorMark[] {
  const marks: EditorMark[] = [];
  for (const d of list)
    for (let n = d.line; n <= (d.endLine ?? d.line); n++) {
      const length = lines[n - 1]?.length ?? 0;
      let start = n === d.line ? d.column - 1 : 0;
      const end =
        n === (d.endLine ?? d.line) ? (d.endColumn ?? start + 2) - 1 : length;
      // A position past the end still underlines the last character.
      if (start >= length) start = Math.max(0, length - 1);
      marks.push({
        line: n - 1,
        start,
        end: Math.max(end, start + 1),
        cls: `d-${d.severity}`,
      });
    }
  return marks;
}

/** The words that say one diagnostic. */
export function describeDiagnostic(
  host: CodeEditorHost,
  d: CodeDiagnostic,
): string {
  const severity = { error: 'Error', warning: 'Warning', info: 'Info' }[
    d.severity
  ];
  return host.bridge.text('codeEditorProblem', {
    severity: host.bridge.text(`codeEditor${severity}`),
    line: d.line,
    column: d.column,
    message: d.message,
  });
}

/** Selects a diagnostic, scrolls to it and says so. */
export function selectDiagnostic(
  host: CodeEditorHost,
  d: CodeDiagnostic,
): void {
  const input = host.bridge.input();
  if (!input) return;
  const from = getOffset(input.value, d.line - 1, d.column - 1);
  const to = getOffset(
    input.value,
    (d.endLine ?? d.line) - 1,
    (d.endColumn ?? d.column) - 1,
  );
  input.focus();
  input.setSelectionRange(from, Math.max(from, to));
  host.bridge.reveal?.(d.line - 1, d.column - 1);
  host.bridge.announce(describeDiagnostic(host, d));
  host.bridge.emit('diagnostic-select', { diagnostic: d });
}

/** The diagnostic after (1) or before (-1) the caret, around the ends. */
export function goToDiagnostic(host: CodeEditorHost, step: number): void {
  const list = getDiagnostics(host);
  if (!list.length) return;
  const { text, start } = host.bridge.state();
  const offsets = list.map((d) => getOffset(text, d.line - 1, d.column - 1));
  const found =
    step > 0
      ? offsets.findIndex((at) => at > start)
      : offsets.filter((at) => at < start).length - 1;
  const index = found >= 0 ? found : step > 0 ? 0 : list.length - 1;
  selectDiagnostic(host, list[index]!);
}
