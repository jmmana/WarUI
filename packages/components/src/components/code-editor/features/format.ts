/** Formatting with the formatters of the code view: SQL and JSON. */
import { getBridge } from '../code-editor-shared.js';
import {
  formatJson,
  resolveLanguage,
  tryFormatSql,
} from '@warlockcode/warui-core/code-view';
import type { CodeEditorHost } from '../code-editor-bridge.js';

/** The formatted text, or why there is none. */
function formatText(
  host: CodeEditorHost,
  text: string,
): { text?: string; reason?: string } {
  const definition = resolveLanguage(host.language, host.dialect);
  if (definition.family === 'sql') {
    const result = tryFormatSql(text, {
      language: definition.id,
      dialect: host.dialect || undefined,
      ...host.formatOptions,
    });
    return result.ok ? { text: result.text } : { reason: result.reason };
  }
  if (!/^jsonc?$/.test(definition.id)) return { reason: 'unsupported' };
  const result = formatJson(text, {
    indent: host.tabSize,
    ...host.formatOptions,
  });
  return result.ok ? { text: result.text } : { reason: result.error.message };
}

/** Formats the whole text as one undo step and fires `war-format`. */
export function applyFormat(host: CodeEditorHost): boolean {
  if (host.readOnly || host.effectivelyDisabled) return false;
  const state = getBridge(host).state();
  const { text, reason } = formatText(host, state.text);
  const ok = text !== undefined;
  if (ok) {
    const caret = Math.min(state.end, text.length);
    getBridge(host).applyEdit({ text, start: caret, end: caret });
  }
  getBridge(host).announce(
    getBridge(host).text(ok ? 'codeEditorFormatted' : 'codeEditorFormatFailed'),
  );
  getBridge(host).emit('format', ok ? { ok } : { ok, reason });
  return ok;
}
