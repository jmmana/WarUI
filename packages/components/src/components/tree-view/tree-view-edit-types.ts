import type { TemplateResult } from 'lit';
import type { WarTreeItem } from './tree-view-types.js';

export type WarTreeEditTrigger = 'f2' | 'dblclick';
export type WarTreeDoubleClickAction = 'edit' | 'expand' | 'edit-leaves-only';
export type WarTreeBlurAction = 'commit' | 'cancel' | 'keep-open';
export type WarTreeTabAction = 'commit' | 'commit-and-edit-next' | 'none';
export type WarTreeEditEndReason =
  'enter' | 'escape' | 'blur' | 'blur-invalid' | 'tab' | 'api' | 'external';
export type WarTreeEditSelection =
  | 'all'
  | 'end'
  | 'start'
  | 'basename'
  | ((item: WarTreeItem, value: string) => readonly [number, number]);

/** Why a value is not accepted. */
export type WarTreeEditErrorCode =
  | 'required'
  | 'minLength'
  | 'maxLength'
  | 'forbiddenChars'
  | 'bidi'
  | 'pattern'
  | 'duplicate'
  | 'custom'
  | 'parse'
  | 'async'
  | 'unavailable'
  | 'timeout'
  | 'save';

export interface WarTreeEditError {
  code: WarTreeEditErrorCode;
  message: string;
}

export type WarTreeNormalizeStep = 'trim' | 'collapse-spaces' | 'nfc';

export interface WarTreeEditRules {
  required?: boolean;
  minLength?: number;
  /** Counted in grapheme clusters: an emoji is one. */
  maxLength?: number;
  forbiddenChars?: string;
  /** Refuses bidirectional control characters such as U+202E. */
  noBidiControls?: boolean;
  pattern?: RegExp | string;
  uniqueAmongSiblings?: boolean;
  uniqueCompare?:
    | 'exact'
    | 'case-insensitive'
    | 'locale-insensitive'
    | ((name: string, other: string) => boolean);
}

/** Texts that replace the built-in ones, by error code. */
export type WarTreeEditMessages = Partial<
  Record<
    WarTreeEditErrorCode,
    string | ((detail: Record<string, string | number>) => string)
  >
>;

export type WarTreeValidate = (
  value: string,
  item: WarTreeItem,
) => string | null;
export type WarTreeValidateAsync = (
  value: string,
  item: WarTreeItem,
  context: { signal: AbortSignal },
) => Promise<string | null>;

export type WarTreeEditableRule = (
  item: WarTreeItem,
) => boolean | { editable: boolean; reason?: string };

/** One change handed to `onEditPersist`. */
export interface WarTreeEditChange {
  nodeId: string;
  node: WarTreeItem;
  value: unknown;
  previousValue: unknown;
  isNew: boolean;
  signal: AbortSignal;
}

/** May answer with the name the server kept. */
export type WarTreeEditPersist = (
  change: WarTreeEditChange,
) => Promise<unknown>;

export interface WarTreeEditorContext {
  value: string;
  setValue(value: string): void;
  commit(): void;
  cancel(): void;
  node: WarTreeItem;
  error: WarTreeEditError | undefined;
}

export type WarTreeEditorTemplate = (
  context: WarTreeEditorContext,
) => TemplateResult;

export interface WarTreeErrorContext extends WarTreeEditError {
  value: string;
}

export interface WarTreeAnnouncementValues {
  oldValue: string;
  newValue: string;
  error: string;
  node: WarTreeItem;
}

export type WarTreeAnnouncementEvent =
  'editStart' | 'commit' | 'cancel' | 'error' | 'rollback';

export type WarTreeAnnouncements =
  | 'default'
  | 'off'
  | Partial<
      Record<
        WarTreeAnnouncementEvent,
        string | ((values: WarTreeAnnouncementValues) => string)
      >
    >;

export interface WarTreeNodeEditState {
  invalid: WarTreeEditError | undefined;
  saveState: 'idle' | 'saving' | 'error';
  saveError: string | undefined;
  isNew: boolean;
}

/** What every editing event carries. */
export interface WarTreeEditDetail {
  nodeId: string;
  node: WarTreeItem;
  trigger: string;
  editId: number;
}

export interface WarTreeEditStartDetail extends WarTreeEditDetail {
  value: string;
  setInitialValue(value: string): void;
}
