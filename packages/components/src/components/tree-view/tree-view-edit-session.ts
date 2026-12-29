/** One edit in progress and what the parts of the editor ask of each other. */
import type { TreeNode } from './tree-view-data.js';
import type { TreeViewHost } from './tree-view-host.js';
import type {
  WarTreeAnnouncementEvent,
  WarTreeAnnouncementValues,
  WarTreeEditDetail,
  WarTreeEditError,
  WarTreeEditErrorCode,
} from './tree-view-edit-types.js';
import type { WarTreeItem } from './tree-view-types.js';

export interface EditSession {
  editId: number;
  key: string;
  trigger: string;
  item: WarTreeItem;
  /** The value the editor opened with. */
  original: string;
  value: string;
  error: WarTreeEditError | undefined;
  isComposing: boolean;
  isChecking: boolean;
  isSaving: boolean;
  isCommitting: boolean;
  /** The check under way, and the value it is for. */
  check: Promise<WarTreeEditError | undefined> | undefined;
  checked: string | undefined;
  abort: AbortController | undefined;
  timer: ReturnType<typeof setTimeout> | undefined;
}

export interface EditContext {
  readonly host: TreeViewHost;
  getSession(): EditSession | undefined;
  getNode(key: string): TreeNode | undefined;
  getDetail(session: EditSession): WarTreeEditDetail;
  getError(
    code: WarTreeEditErrorCode,
    detail?: Record<string, string | number>,
    text?: string,
  ): WarTreeEditError;
  announceEvent(
    event: WarTreeAnnouncementEvent,
    values: Partial<WarTreeAnnouncementValues>,
  ): void;
  announceText(text: string, politeness?: 'polite' | 'assertive'): void;
  /** Sets the error of the open editor and says so when it changed. */
  setError(session: EditSession, error: WarTreeEditError | undefined): void;
  isNew(key: string): boolean;
}
