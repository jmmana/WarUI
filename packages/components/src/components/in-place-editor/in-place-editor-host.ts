import type { TemplateResult } from 'lit';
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
  runValidation: (value: unknown) => Promise<void>;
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
  commit: (next: unknown) => Promise<boolean>;
  emptyLabel: string;
  onDisplayClick: (event: MouseEvent) => void;
  onDisplayKey: (event: KeyboardEvent) => void;
  onFieldKey: (event: KeyboardEvent) => void;
  onBlurOut: (event: FocusEvent) => void;
  renderField: (input: (type: string, extra?: Record<string, unknown> | undefined) => TemplateResult, label: string, invalid: boolean) => TemplateResult;
  renderCounter: () => TemplateResult;
  queryLookup: (query: string) => void;
  joinGroup: () => void;
  formOwner: HTMLFormElement | null;
  onFormData: (event: Event) => void;
  leaveGroup: () => void;
  onOutside: (event: Event) => void;
}

/** The element with its private members visible to the base classes. */
export type InPlaceEditorHost = Pick<WarInPlaceEditor, keyof WarInPlaceEditor> & InPlaceEditorHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getInPlaceEditorHost(element: WarElement): InPlaceEditorHost {
  return element as unknown as InPlaceEditorHost;
}
