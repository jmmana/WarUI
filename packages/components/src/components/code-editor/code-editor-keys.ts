import { KEY_ORDER, type EditorBridge } from './code-editor-bridge.js';

/** The commands the core starts itself, so their code loads on the first use. */
export interface CodeEditorCommands {
  run(): void;
  format(): unknown;
  openFind(isReplace?: boolean): unknown;
  openGoToLine(): unknown;
  nextDiagnostic(): unknown;
  previousDiagnostic(): unknown;
  showCompletions(): unknown;
}

/** The core command a key stands for, if any. */
function getCommand(
  commands: CodeEditorCommands,
  event: KeyboardEvent,
): (() => unknown) | undefined {
  const { code, key, shiftKey, altKey } = event;
  const isMod = event.ctrlKey || event.metaKey;
  if (isMod && key === 'Enter') return () => commands.run();
  if (key === 'F8')
    return () =>
      shiftKey ? commands.previousDiagnostic() : commands.nextDiagnostic();
  if (altKey && shiftKey && code === 'KeyF') return () => commands.format();
  if (event.ctrlKey && code === 'Space')
    return () => commands.showCompletions();
  if (!isMod || altKey || shiftKey) return undefined;
  if (code === 'KeyF') return () => commands.openFind();
  if (code === 'KeyH') return () => commands.openFind(true);
  if (code === 'KeyG') return () => commands.openGoToLine();
  return undefined;
}

/** Gives a key to the features in order, then to the core commands. */
export function handleEditorKey(
  commands: CodeEditorCommands,
  bridge: EditorBridge,
  event: KeyboardEvent,
): void {
  if (event.isComposing || event.defaultPrevented) return;
  const isUsed = KEY_ORDER.some((name) => bridge.keys.get(name)?.(event));
  const command = isUsed ? undefined : getCommand(commands, event);
  if (!isUsed && !command) return;
  event.preventDefault();
  event.stopPropagation();
  command?.();
}
