import type { WarMarkdownEditorSelection } from './markdown-editor-types.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

/** Where a command was run from. */
export type WarMarkdownEditorCommandSource =
  | 'toolbar'
  | 'shortcut'
  | 'bubble'
  | 'api'
  | 'palette';

/** What `execute` resolves with. */
export interface WarMarkdownEditorCommandResult {
  ok: boolean;
  changed: boolean;
  reason?:
    | 'disabled'
    | 'unknown'
    | 'invalid-args'
    | 'cancelled'
    | 'reentrant'
    | 'not-ready'
    | 'error';
  error?: unknown;
}

/** What a command's `run`, `isActive` and `isEnabled` receive. */
export interface WarMarkdownEditorCommandContext {
  readonly editor: WarMarkdownEditor;
  readonly id: string;
  readonly args: unknown;
  readonly text: string;
  readonly selection: WarMarkdownEditorSelection;
  /** Replaces the selection. */
  insert(text: string, select?: 'end' | 'inserted'): void;
  /** Writes a whole new text and selection. */
  replace(state: { text: string; start: number; end: number }): void;
  /** Runs what this command replaced or wraps. */
  callOriginal(args?: unknown): unknown;
}

/** A command of the editor. */
export interface WarMarkdownEditorCommand {
  id: string;
  label: string;
  shortcut?: string;
  /** Has a pressed state. */
  toggle?: boolean;
  run(context: WarMarkdownEditorCommandContext): unknown;
  isActive?(context: WarMarkdownEditorCommandContext): boolean | 'mixed';
  isEnabled?(context: WarMarkdownEditorCommandContext): boolean;
  /** Allowed argument names and types; a `?` marks an optional one. */
  argsSchema?: Readonly<
    Record<
      string,
      'string' | 'number' | 'boolean' | 'string?' | 'number?' | 'boolean?'
    >
  >;
}

/** A command as `getCommand` and `listCommands` describe it. */
export interface WarMarkdownEditorCommandInfo {
  id: string;
  label: string;
  shortcut?: string;
  toggle?: boolean;
  source: 'built-in' | 'custom';
}

/** Runs around a command; call `context.callOriginal()` to run it. */
export type WarMarkdownEditorCommandWrapper = (
  context: WarMarkdownEditorCommandContext,
) => unknown;

/** How `execute` was asked to run. */
export interface WarMarkdownEditorCommandOptions {
  source?: WarMarkdownEditorCommandSource;
  /** A message for screen readers, said when the command changed the text. */
  announce?: string;
}
