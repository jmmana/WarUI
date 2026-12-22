/** Keyboard shortcuts, the caret position and the public commands. */
import type { WarFeatureController } from '../../../base/features.js';
import { KEY_ORDER, type CodeEditorHost } from '../code-editor-bridge.js';
import { getLineColumn, getOffset } from '../code-editor-position.js';
import { getBridge } from '../code-editor-shared.js';

/** The selected text; empty when nothing is selected. */
export function getSelection(host: CodeEditorHost): string {
  const { text, start, end } = getBridge(host).state();
  return text.slice(start, end);
}

/** Asks the application to run the text. */
export function handleRun(host: CodeEditorHost): void {
  if (host.effectivelyDisabled) return;
  getBridge(host).emit('run', {
    value: host.value,
    selection: getSelection(host),
  });
}

/** Puts the caret on a line and column, both from 1, and scrolls there. */
export async function applyGoToLine(
  host: CodeEditorHost,
  line: number,
  column: number,
): Promise<void> {
  await host.useFeature('view');
  const bridge = getBridge(host);
  const input = bridge.input();
  if (!input) return;
  const row = Math.max(0, line - 1);
  const at = getOffset(input.value, row, Math.max(0, column - 1));
  input.focus();
  input.setSelectionRange(at, at);
  syncCaret(host);
  bridge.reveal?.(row, Math.max(0, column - 1));
}

/** The command a key stands for, if any. */
function getCommand(
  host: CodeEditorHost,
  event: KeyboardEvent,
): (() => unknown) | undefined {
  const { code, key, shiftKey, altKey } = event;
  const isMod = event.ctrlKey || event.metaKey;
  if (isMod && key === 'Enter') return () => handleRun(host);
  if (key === 'F8')
    return () =>
      shiftKey ? host.previousDiagnostic() : host.nextDiagnostic();
  if (altKey && shiftKey && code === 'KeyF') return () => host.format();
  if (event.ctrlKey && code === 'Space') return () => host.showCompletions();
  if (!isMod || altKey || shiftKey) return undefined;
  if (code === 'KeyF') return () => host.openFind();
  if (code === 'KeyH') return () => host.openFind(true);
  if (code === 'KeyG') return () => host.openGoToLine();
  return undefined;
}

/** Gives a key to the features in order, then to the commands. */
export function handleKey(host: CodeEditorHost, event: KeyboardEvent): void {
  if (event.isComposing) return;
  const { keys } = getBridge(host);
  const isUsed = KEY_ORDER.some((name) => keys.get(name)?.(event));
  const command = isUsed ? undefined : getCommand(host, event);
  if (!isUsed && !command) return;
  event.preventDefault();
  event.stopPropagation();
  command?.();
}

/** Shows where the caret is. */
function syncCaret(host: CodeEditorHost): void {
  const { text, end } = getBridge(host).state();
  const at = getLineColumn(text, end);
  const caret = { line: at.line + 1, column: at.column + 1 };
  if (caret.line === host.caret.line && caret.column === host.caret.column)
    return;
  host.caret = caret;
}

/** Follows the caret. */
export function createController(host: CodeEditorHost): WarFeatureController {
  const moved = (): void => syncCaret(host);
  host.syncCaret = moved;
  for (const type of ['input', 'keyup', 'pointerup', 'selectionchange'])
    host.renderRoot.addEventListener(type, moved);
  return { hostUpdated: moved, hostConnected: () => host.requestUpdate() };
}
