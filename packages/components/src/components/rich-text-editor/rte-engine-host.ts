import type { RichTextCore } from './rte-engine.js';
import type { RichTextNode } from './rte-schema.js';
import { RichTextMapping, RichTextStep, RichTextTransaction, type RichTextOrigin, type RichTextSelection, type RichTextState } from './rte-state.js';
import type { RichTextHistoryEntry, RichTextChangeEvent, Listener } from './rte-engine-types.js';
import { RichTextTrackedPosition } from './rte-engine-constants.js';

/** Private and protected members of RichTextCore used by the split modules. */
export interface RichTextCoreInternals {
  current: RichTextState;
  listeners: Map<string, Set<Listener>>;
  undoStack: RichTextHistoryEntry[];
  redoStack: RichTextHistoryEntry[];
  composing: boolean;
  deferred: (() => void)[];
  tracked: Set<RichTextTrackedPosition>;
  pendingChange: RichTextChangeEvent | null;
  changeTimer: number | undefined;
  destroyed: boolean;
  load(value: unknown): RichTextNode;
  record(tr: RichTextTransaction, selBefore: RichTextSelection, selAfter: RichTextSelection, from: number): void;
  rebase(mapping: RichTextMapping): void;
  travel(from: RichTextHistoryEntry[], to: RichTextHistoryEntry[], origin: string): boolean;
  reject(tr: RichTextTransaction, reason: string, origin: RichTextOrigin): false;
  commit(tr: RichTextTransaction, origin: RichTextOrigin, flags?: { skipChecks?: boolean }): boolean;
  normalizeTransaction(tr: RichTextTransaction): void;
  finish(tr: RichTextTransaction, oldState: RichTextState, origin: RichTextOrigin, changes: boolean, applied: RichTextTransaction[]): void;
  queueChange(event: RichTextChangeEvent, mapping: RichTextMapping): void;
  confirmedVersion: number;
  unconfirmed: RichTextStep[];
  rebaseOnly(mapping: RichTextMapping): void;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
}

/** RichTextCore as the split modules see it: public members plus RichTextCoreInternals. */
export type RichTextCoreHost = Pick<RichTextCore, keyof RichTextCore> & RichTextCoreInternals;

/** Gives the split modules typed access to the element's private members. */
export function getRichTextCoreHost(element: object): RichTextCoreHost {
  return element as unknown as RichTextCoreHost;
}
