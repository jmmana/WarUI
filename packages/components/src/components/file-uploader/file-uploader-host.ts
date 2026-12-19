import type { WarElement } from '../../base/war-element.js';
import type { WarFileUploader } from './war-file-uploader.js';
import { nothing } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarFileUploaderDialog } from './dialogs.js';
import type { WarFileUploaderItem, WarFileUploaderReject } from './file-uploader-types.js';

/** Private and protected members of WarFileUploader used by the split modules. */
export interface FileUploaderInternals {
  internals: ElementInternals | undefined;
  pendingGroup: string | undefined;
  dialog: WarFileUploaderDialog | undefined;
  scrolled: number;
  announcement: string;
  rejected: WarFileUploaderReject[];
  dragging: boolean;
  pageDragging: boolean;
  i18n: LocalizeController;
  t(key: string, params?: Record<string, string>): string;
  displayName(item: WarFileUploaderItem): string;
  runs: Map<string, { ctrl: AbortController; offset: number; stop: "pause" | "cancel" | "offline" | undefined; }>;
  problem: string;
  undoTimers: Map<string, number>;
  offsets: Map<string, number>;
  uid: string;
  objectUrls: Map<Blob, string>;
  errors: { source: string; message: string; }[];
  recorder: { stop(): void; } | undefined;
  captureTicket: number;
  returnFocus: HTMLElement | null;
  urlFor(file: Blob): string;
  pruneUrls(): void;
  report(source: string, error: unknown): string;
  readable(file: Blob): boolean;
  open(next: WarFileUploaderDialog): Promise<void>;
  step(delta: number): void;
  captureAction(action: 'shot' | 'record' | 'stop' | 'retake' | 'use'): Promise<void>;
  backgroundRow(key: string, result: '' | 'success' | 'failure'): string;
  reported: string;
  firstUpdated(): void;
  onListKey: (event: KeyboardEvent) => void;
  announceChange(before: WarFileUploaderItem[] | undefined): void;
  readonly uploads: boolean;
  pump(): void;
  startPending(): void;
  resumeStorageKey(item: WarFileUploaderItem): string;
  run(id: string): Promise<void>;
  limitFor(file: File): number;
  asyncChecks(file: File): Promise<Omit<WarFileUploaderReject, 'file'> | undefined> | undefined;
  move(id: string, delta: number): void;
  finishRemove(id: string): void;
  onChange: (event: Event) => void;
  onDragOver: (event: DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (event: DragEvent) => void;
  renderItem(item: WarFileUploaderItem): import("lit").TemplateResult<1>;
  renderName(item: WarFileUploaderItem): unknown;
  renderThumb(item: WarFileUploaderItem): import("lit").TemplateResult<1>;
  renderDialog(): import("lit").TemplateResult<1> | typeof nothing;
  onDialogKey: (event: KeyboardEvent) => void;
  renderQuota(): import("lit").TemplateResult<1>;
  renderSummary(): import("lit").TemplateResult<1>;
  renderLists(): import("lit").TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarFileUploader as the split modules see it: public members plus FileUploaderInternals. */
export type FileUploaderHost = Pick<WarFileUploader, keyof WarFileUploader> & FileUploaderInternals;

/** Gives the split modules typed access to the element's private members. */
export function getFileUploaderHost(element: WarElement): FileUploaderHost {
  return element as unknown as FileUploaderHost;
}
