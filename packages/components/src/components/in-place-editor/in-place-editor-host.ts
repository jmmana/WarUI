import type { WarElement } from '../../base/war-element.js';
import type { WarInPlaceEditor } from './war-in-place-editor.js';

/** Every private member the chain classes of the in-place-editor share. */
export interface InPlaceEditorHostInternals {
  errors: string[];
  abort: AbortController | undefined;
  cleanups: (() => void)[];
  isEqual: (a: unknown, b: unknown) => boolean;
  draft: unknown;
  toDraft: (value: unknown) => unknown;
  warnings: string[];
  pendingSaves: unknown[];
  audit: { value: unknown; at: number; }[];
  draftReady: boolean;
  focusPending: boolean;
  fromDraft: (draft: unknown) => unknown;
  confirming: boolean;
  pushUndo: (previous: unknown) => void;
  lastAction: (() => void) | null;
  seq: number;
  lastSaved: unknown;
  feedback: string;
  undoStack: unknown[];
  undoneAt: number;
  redoStack: unknown[];
  hasConflict: boolean;
  validating: boolean;
  writeDraft: (draft: unknown) => void;
  lookup: string[];
  revealed: boolean;
  emptyLabel: string;
  onDisplayClick: (event: MouseEvent) => void;
  onDisplayKey: (event: KeyboardEvent) => void;
  queryLookup: (query: string) => void;
  joinGroup: () => void;
  formOwner: HTMLFormElement | null;
  onFormData: (event: Event) => void;
  leaveGroup: () => void;
  onOutside: (event: Event) => void;
  finish: (reason: string) => void;
  send: (name: string, detail: unknown, cancelable?: boolean) => boolean;
  speak: (message: string, level?: 'minimal' | 'normal' | 'verbose') => void;
  later: (key: string, run: () => void, ms: number) => void;
}

/** The element with its private members visible to the base classes. */
export type InPlaceEditorHost = Pick<WarInPlaceEditor, keyof WarInPlaceEditor> & InPlaceEditorHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getInPlaceEditorHost(element: WarElement): InPlaceEditorHost {
  return element as unknown as InPlaceEditorHost;
}
