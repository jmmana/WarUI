/** The contract between the editor core and its features; not part of the public API. */
import type { LineTokens } from './code-editor-tokens-types.js';
import type { MdState } from '../markdown-editor/md-commands.js';
import type {
  WarCodeCompletions,
  WarCodeEditorDiagnostic,
} from './code-editor-types.js';

/** A coloured or underlined stretch of one line; `line` and offsets start at 0. */
export interface EditorMark {
  line: number;
  start: number;
  end: number;
  cls: string;
}

/** Returns true when the key was used, which stops the later handlers. */
export type KeyHandler = (event: KeyboardEvent) => boolean;

/** Key handlers run in this order. */
export const KEY_ORDER = ['complete', 'search', 'diagnostics', 'editing'];

/** What features use of the editor core. */
export interface EditorBridge {
  input(): HTMLTextAreaElement | null;
  state(): MdState;
  /** Writes text and selection, as an edit of the user. */
  applyEdit(next: MdState, group?: string): void;
  readonly marks: Map<string, EditorMark[]>;
  readonly keys: Map<string, KeyHandler>;
  /** Called to repaint the layer. */
  readonly painters: Set<() => void>;
  /** Called after each edit of the user. */
  readonly editListeners: Set<(inputType: string, data: string) => void>;
  tokenize?: (lines: readonly string[], end: number) => LineTokens;
  caretRect?: () => DOMRect | undefined;
  /** Scrolls a 0-based line and column into view. */
  reveal?: (line: number, column: number) => void;
  paint(): void;
  announce(text: string): void;
  text(key: string, values?: Record<string, string | number>): string;
  emit(name: string, detail: unknown, cancelable?: boolean): boolean;
}

/** The members of WarCodeEditor that features read and write. */
export interface CodeEditorHost extends HTMLElement {
  value: string;
  readOnly: boolean;
  readonly effectivelyDisabled: boolean;
  language: string;
  dialect: string;
  lineNumbers: boolean;
  wrap: boolean;
  tabSize: number;
  highlightActiveLine: boolean;
  tabMovesFocus: boolean;
  diagnostics: readonly WarCodeEditorDiagnostic[];
  completions: WarCodeCompletions | null;
  formatOptions: Record<string, unknown>;
  readonly updateComplete: Promise<boolean>;
  readonly renderRoot: HTMLElement | DocumentFragment;
  requestUpdate(): void;
  /** The value the text had when it got the focus; the first undo step. */
  readonly focusValue: string;
  caret: { line: number; column: number };
  syncCaret?: () => void;
  useFeature(name: 'view'): Promise<unknown>;
  format(): Promise<boolean>;
  openFind(isReplace?: boolean): Promise<void>;
  openGoToLine(): Promise<void>;
  nextDiagnostic(): Promise<void>;
  previousDiagnostic(): Promise<void>;
  showCompletions(): Promise<void>;
}
