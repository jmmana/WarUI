import type { RichTextAttrPolicy } from './rte-doc.js';
import type { RichTextCommandMap } from './rte-commands.js';
import type { RichTextNode, RichTextSchema } from './rte-schema.js';
import { RichTextStep, RichTextTransaction, type RichTextOrigin, type RichTextSelection, type RichTextState } from './rte-state.js';
import { RichTextTrackedPosition } from './rte-engine-constants.js';

export interface RichTextHistoryEntry {
  steps: RichTextStep[];
  selBefore: RichTextSelection;
  selAfter: RichTextSelection;
  time: number;
  closed: boolean;
  /** True for a mark change, which never merges with typing. */
  formatting?: boolean;
}

export interface RichTextRejection {
  reason: string;
  origin: RichTextOrigin;
  transaction: RichTextTransaction;
}

export interface RichTextChangeEvent {
  value: RichTextNode;
  origin: RichTextOrigin;
  docChanged: boolean;
  changedRanges: { from: number; to: number }[];
  steps: ReturnType<RichTextStep['toJSON']>[];
}

export interface RichTextNormalizer {
  name: string;
  priority?: number;
  normalize(doc: RichTextNode, schema: RichTextSchema): RichTextNode | null;
}

export type RichTextTransactionFilter = (
  tr: RichTextTransaction,
  state: RichTextState,
) => boolean | string;
export type RichTextAppendTransaction = (
  trs: readonly RichTextTransaction[],
  oldState: RichTextState,
  newState: RichTextState,
) => RichTextTransaction | null | undefined;
export interface RichTextCoreOptions {
  schema?: RichTextSchema;
  value?: unknown;
  normalizeOnLoad?: boolean;
  strictMode?: boolean;
  attrPolicy?: RichTextAttrPolicy;
  historyDepth?: number;
  groupDelay?: number;
  clearHistoryOnExternal?: boolean;
  editable?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  allowApiChangesWhenReadOnly?: boolean;
  maxLength?: number;
  filterTransaction?: RichTextTransactionFilter | RichTextTransactionFilter[];
  appendTransaction?: RichTextAppendTransaction | RichTextAppendTransaction[];
  normalizers?: RichTextNormalizer[];
  deferDuringComposition?: boolean;
  changeDebounce?: number;
  coalesce?: boolean;
  commands?: RichTextCommandMap;
  atomBackspace?: 'select' | 'delete';
  appendIterationCap?: number;
  /** Keep the pending stored marks when the caret moves (default false: they are discarded). */
  keepStoredMarks?: boolean;
}

export type RichTextEventName =
  | 'transaction'
  | 'change'
  | 'selection'
  | 'rejected'
  | 'normalize'
  | 'ready'
  | 'editable'
  | 'composition'
  | 'attributeError'
  | 'error'
  | 'history';

export type Listener = (payload: never) => void;

export interface RichTextBookmark {
  selection: RichTextSelection;
  anchor: RichTextTrackedPosition | null;
  head: RichTextTrackedPosition | null;
}
