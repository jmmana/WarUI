/**
 * The names and rules of the commands. They stay in the core so that the
 * methods that answer at once are right before the commands download.
 */
import { devWarn } from '../../base/dev-warn.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import type {
  WarMarkdownEditorCommand,
  WarMarkdownEditorCommandContext,
  WarMarkdownEditorCommandInfo,
  WarMarkdownEditorCommandWrapper,
} from './markdown-editor-command-types.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

/** Id, label and, for a few, the shortcut, in toolbar order. */
const BUILT_INS: Readonly<Record<string, readonly [string, string?]>> = {
  bold: ['Bold'],
  italic: ['Italic'],
  strikethrough: ['Strikethrough'],
  heading: ['Heading'],
  quote: ['Quote'],
  code: ['Code'],
  link: ['Link'],
  bulletList: ['Bulleted list'],
  orderedList: ['Numbered list'],
  undo: ['Undo', 'Mod+Z'],
  redo: ['Redo', 'Mod+Shift+Z'],
};

/** A command as `getCommand` and `listCommands` describe it. */
export function getCommandInfo(
  editor: WarMarkdownEditor,
  id: string,
): WarMarkdownEditorCommandInfo | undefined {
  const custom = getMarkdownEditorInternals(editor).commands.get(id);
  const builtIn = Object.hasOwn(BUILT_INS, id) ? BUILT_INS[id] : undefined;
  const label = custom?.label ?? builtIn?.[0];
  if (label === undefined) return undefined;
  const shortcut = custom ? custom.shortcut : builtIn?.[1];
  const isToggle = custom ? custom.toggle : !builtIn?.[1];
  return {
    id,
    label,
    source: builtIn ? 'built-in' : 'custom',
    ...(shortcut ? { shortcut } : {}),
    ...(isToggle ? { toggle: true } : {}),
  };
}

/** Every command: the built-in ones, then the registered ones. */
export function getCommandList(
  editor: WarMarkdownEditor,
): WarMarkdownEditorCommandInfo[] {
  const { commands } = getMarkdownEditorInternals(editor);
  const ids = new Set([...Object.keys(BUILT_INS), ...commands.keys()]);
  return [...ids].map((id) => getCommandInfo(editor, id)!);
}

/** What a command sees of the editor at the moment it is asked. */
export function createContext(
  editor: WarMarkdownEditor,
  id: string,
  args: unknown,
  write: (state: { text: string; start: number; end: number }) => void,
  callOriginal: (args?: unknown) => unknown = () => undefined,
): WarMarkdownEditorCommandContext {
  return {
    editor,
    id,
    args,
    text: editor.text,
    selection: editor.getSelection(),
    insert: (text, select) => editor.replaceSelection(text, select),
    replace: write,
    callOriginal,
  };
}

/** Whether a command exists and can run now. */
export function isCommandEnabled(
  editor: WarMarkdownEditor,
  id: string,
): boolean {
  if (!editor.isConnected || !getCommandInfo(editor, id)) return false;
  const custom = getMarkdownEditorInternals(editor).commands.get(id);
  if (custom) {
    try {
      const context = createContext(editor, id, undefined, () => undefined);
      return custom.isEnabled?.(context) !== false;
    } catch (error) {
      devWarn('war-markdown-editor', `isEnabled of "${id}" threw: ${String(error)}`);
      return false;
    }
  }
  if (editor.readOnly || editor.disabled) return false;
  if (id === 'undo') return editor.canUndo();
  if (id === 'redo') return editor.canRedo();
  return editor.currentMode === 'source' || editor.currentMode === 'split';
}

/** Adds a command, or replaces one when `override` is set. */
export function setCommand(
  editor: WarMarkdownEditor,
  command: WarMarkdownEditorCommand,
  options?: { override?: boolean },
): void {
  const id = command?.id;
  const problem = !id
    ? 'needs a string id'
    : typeof command.run !== 'function'
      ? 'needs a run function'
      : !command.label?.trim()
        ? 'needs a label'
        : !options?.override && getCommandInfo(editor, id)
          ? 'already exists; pass { override: true } to replace it'
          : '';
  if (problem) throw new Error(`Command "${id}" ${problem}.`);
  getMarkdownEditorInternals(editor).commands.set(id, command);
}

/** Runs `wrapper` around a command; wrappers added first run first. */
export function setWrapper(
  editor: WarMarkdownEditor,
  id: string,
  wrapper: WarMarkdownEditorCommandWrapper,
): void {
  if (!getCommandInfo(editor, id))
    throw new Error(`Command "${id}" does not exist.`);
  const { wrappers } = getMarkdownEditorInternals(editor);
  wrappers.set(id, [...(wrappers.get(id) ?? []), wrapper]);
}

/** Removes a custom command; a replaced built-in comes back. */
export function updateCommandReset(
  editor: WarMarkdownEditor,
  id: string,
  isReset: boolean,
): void {
  const internals = getMarkdownEditorInternals(editor);
  internals.wrappers.delete(id);
  // `reset` keeps a custom command and only drops what was put around it.
  if (!isReset || Object.hasOwn(BUILT_INS, id)) internals.commands.delete(id);
}
