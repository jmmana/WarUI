import type { CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { uploaderStyles } from './styles.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { accepts, fingerprint, formatSize, matchesPattern, renameFile, sanitizeName, sniffType, uniqueName } from './logic.js';
import { pseudo } from './format.js';
import type { QueueSummary, SortKey } from './queue.js';
import { RETRY_STATUSES } from './upload.js';
import { isDangerousName } from './server.js';
import type { WarFileUploaderImageOps, WarFileUploaderImageRenderer, WarFileUploaderMetadata, WarFileUploaderProcessing } from './processing.js';
import type { WarFileUploaderCaptureKind, WarFileUploaderMediaDevices } from './capture.js';
import type { WarFileUploaderDialog } from './dialogs.js';
import type { WarFileUploaderBackgroundRegistration } from './background.js';
import { en as fileUploaderEnglish } from '@warlockcode/warui-core/i18n/messages/file-uploader';
import { registerMessages } from '../../base/messages.js';
import type { WarFileUploaderItem, WarFileUploaderReject, WarFileUploaderTransport, WarFileUploaderRequest, WarFileUploaderResult, WarFileUploaderDiagnostics } from './file-uploader-types.js';
import { defaultRegistration } from './file-uploader-constants.js';

import { getFileUploaderHost } from './file-uploader-host.js';
import { FILE_UPLOADER_PROPERTIES } from './file-uploader-properties.js';
import { resumeStorageKey, run } from './file-uploader-runner.js';
import { restoreBackground, backgroundRow, uploads, pump, startPending, start, uploadAll, pause, resume, cancel } from './file-uploader-queue-control.js';
import { validity, checkValidity, reportValidity, value, setValue, limitFor, asyncChecks, missingGroups } from './file-uploader-validation.js';
import { addInBatches, readable, metadataOf, download, addFromUrl, replace, summaryData, selection, sort, moveUp, moveDown, move, selectAll, removeSelected, retrySelected, bulkEdit, updateItem, removeItem, undo, finishRemove, retry, clear } from './file-uploader-items.js';
import { urlFor, pruneUrls, release, open, closeDialog, preview, step, edit, applyImageOps, openCapture, captureAction } from './file-uploader-media.js';
import { focus, focusFirstError, onListKey, browse, onChange, onDragOver, onDragLeave, onDrop, onDialogKey } from './file-uploader-interaction.js';
import { t, setMessages, exportTokens, displayName, report, getDiagnostics, whenIdle, updated, firstUpdated, willUpdate, announceChange } from './file-uploader-lifecycle.js';
import { renderItem, renderName, renderThumb } from './file-uploader-render-item.js';
import { renderDialog } from './file-uploader-render-dialog.js';
import { renderQuota, renderSummary, renderLists, render } from './file-uploader-render.js';

export type { WarFileUploaderItem, WarFileUploaderReject, WarFileUploaderTransport, WarFileUploaderRequest, WarFileUploaderResult, WarFileUploaderDiagnostics } from './file-uploader-types.js';
export { TOKENS } from './file-uploader-constants.js';

registerMessages('file-uploader', 'en', fileUploaderEnglish);

let nextId = 0;

/**
 * File picker with a drop zone and a file list. It does not upload: the
 * application listens for `war-files-add` and reports status and progress.
 *
 * @element war-file-uploader
 * @attr {string} accept - Comma-separated extensions or MIME types.
 * @attr {boolean} multiple - Allows several files.
 * @attr {boolean} disabled - Disables picking, dropping and list actions.
 * @attr {string} label - Accessible name and visible title.
 * @attr {string} hint - Helper text describing the drop zone.
 * @fires {CustomEvent<{files: File[], items: object[]}>} war-files-add - Files were accepted.
 * @fires {CustomEvent<{rejected: object[]}>} war-files-reject - Files were refused.
 * @fires {CustomEvent<{id: string}>} war-file-remove - A file was removed.
 * @fires {CustomEvent<{id: string}>} war-file-retry - A failed file should be retried.
 * @fires {CustomEvent<void>} war-files-clear - The list was cleared.
 * @fires {CustomEvent<{value: string[]}>} war-change - The ids of finished files changed.
 * @slot - Extra content per file: a child with `slot="item-<file name>"`.
 * @csspart dropzone - The drop target and picker button.
 * @csspart item - One file row.
 * @csspart error - An error message.
 */
export class WarFileUploader extends WarElement {
  static formAssociated = true;

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  static override properties = FILE_UPLOADER_PROPERTIES;

  static override styles: CSSResultGroup = [WarElement.styles, uploaderStyles];

  declare accept: string;

  declare multiple: boolean;

  declare disabled: boolean;

  declare label: string;

  declare hint: string;

  declare items: WarFileUploaderItem[];

  /** Largest allowed size in bytes; 0 means no limit. */
  declare maxSize: number;

  declare minSize: number;

  declare allowEmpty: boolean;

  /** Most files in the list; 0 means no limit. */
  declare maxFiles: number;

  declare maxTotalSize: number;

  /** Size limits by MIME prefix or extension, e.g. `{ 'image/*': 1e6 }`. */
  declare maxSizeByType: Record<string, number>;

  /** Compares the first bytes of a file with its extension. */
  declare sniffType: boolean;

  /** Regular expression every file name must match. */
  declare namePattern: string;

  declare sanitizeNames: boolean;

  declare duplicates: 'allow' | 'skip' | 'rename' | 'ask';

  declare pasteFiles: boolean;

  /** Accepts drops anywhere on the page and shows an overlay. */
  declare pageDrop: boolean;

  declare directory: boolean;

  /** Names skipped when adding a folder; `*` is a wildcard. */
  declare ignorePatterns: string[];

  declare capture: '' | 'user' | 'environment';

  /** Files larger than this ask `confirm` first; 0 disables. */
  declare warnSize: number;

  declare validators: ((
    file: File,
  ) => string | undefined | Promise<string | undefined>)[];

  declare imageRules: {
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    aspectRatio?: number;
  };

  declare mediaRules: { maxDuration?: number };

  declare documentRules: { maxPages?: number; blockProtected?: boolean };

  declare confirm:
    ((message: string, file: File) => boolean | Promise<boolean>) | undefined;

  declare initialFiles: File[];

  /** Upload URL. Without it the application owns the upload. */
  declare action: string;

  declare method: string;

  declare headers: Record<string, string>;

  declare fields: Record<string, string>;

  /** Replaces the XMLHttpRequest transport, e.g. a mock server. */
  declare transport: WarFileUploaderTransport | undefined;

  /** Returns the target of each file, for direct-to-storage uploads. */
  declare signer:
    | ((file: File) => Promise<{
        url: string;
        method?: string;
        headers?: Record<string, string>;
      }>)
    | undefined;

  declare chunked: boolean;

  declare chunkSize: number;

  declare retries: number;

  /** First retry delay in milliseconds; doubles each time. */
  declare backoff: number;

  declare retryOn: number[];

  /** Uploads that run at once. */
  declare concurrency: number;

  declare autoUpload: boolean;

  declare timeout: number;

  declare stallTimeout: number;

  /** Bytes per second; 0 means no limit. */
  declare maxSpeed: number;

  declare checksum: '' | 'sha-256' | 'sha-1' | 'sha-512';

  declare resumable: boolean;

  declare resumeKey: string;

  /** Pauses uploads while `offline` and resumes them when it clears. */
  declare networkAware: boolean;

  declare offline: boolean;

  /** Shows the total progress bar and counts. */
  declare summary: boolean;

  declare sortBy: '' | 'name' | 'size' | 'status';

  /** Shows move up and move down buttons. */
  declare sortable: boolean;

  declare groups: {
    id: string;
    label: string;
    accept?: string;
    required?: boolean;
  }[];

  declare metadataFields: { name: string; label: string }[];

  declare selectable: boolean;

  declare layout: 'list' | 'grid' | 'compact' | 'button';

  /** Milliseconds after which finished rows disappear; 0 keeps them. */
  declare hideAfter: number;

  /** Storage key; when set the queue survives a reload. */
  declare persistQueue: string;

  declare private pendingGroup: string | undefined;

  declare density: 'compact' | 'comfortable' | 'spacious';

  declare size: 'sm' | 'md' | 'lg';

  declare theme: '' | 'high-contrast';

  declare dropzoneStyle: 'dashed' | 'solid' | 'filled';

  declare progressStyle: 'bar' | 'thin' | 'segmented';

  /** Replaces the content of a row; the buttons stay. */
  declare itemTemplate: ((item: WarFileUploaderItem) => unknown) | undefined;

  /** Texts that replace the built-in ones, by key. */
  declare messages: Record<string, string>;

  declare locale: string;

  declare sizeUnits: 'si' | 'binary';

  declare numberingSystem: string;

  declare dateFormat: 'short' | 'medium' | 'long' | 'relative';

  declare timeZone: string;

  declare truncate: '' | 'middle';

  declare maxNameLength: number;

  declare normalizeName: boolean;

  declare pseudoLocale: boolean;

  declare typeNames: Record<string, string>;

  declare showTypes: boolean;

  declare showDates: boolean;

  /** Writes status changes to a live region. */
  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTargets: boolean;

  /** Last chance to change a request: URL, headers or fields. */
  declare buildRequest:
    ((request: WarFileUploaderRequest) => WarFileUploaderRequest) | undefined;

  declare getToken: ((refresh: boolean) => Promise<string>) | undefined;

  declare responseMapper:
    ((body: unknown) => WarFileUploaderResult) | undefined;

  /** Called when a removal is final, e.g. to delete on the server. */
  declare onRemove:
    ((item: WarFileUploaderItem) => void | Promise<void>) | undefined;

  /** Milliseconds during which a removal can be undone; 0 removes at once. */
  declare undoWindow: number;

  declare name: string;

  declare required: boolean;

  /** Makes the form invalid while files are uploading. */
  declare blockSubmit: boolean;

  declare security: 'off' | 'strict';

  declare scanHook: ((file: File) => Promise<boolean>) | undefined;

  declare requireConsent: boolean;

  declare consent: boolean;

  declare existingFiles: WarFileUploaderItem[];

  declare openMode: 'download' | 'tab';

  declare targets: Record<string, string>;

  declare route: ((file: File) => string) | undefined;

  /** Bytes the user may store in total; 0 means no limit. */
  declare quota: number;

  declare usedBytes: number;

  /** Shows thumbnails, type icons and a preview button. */
  declare previews: boolean;

  /** Adds an edit button to images: crop, rotate and adjust. */
  declare editable: boolean;

  /** Changes made to every accepted file before it is sent. */
  declare processing: WarFileUploaderProcessing | undefined;

  /** Replaces the canvas drawing, e.g. in tests. */
  declare imageRenderer: WarFileUploaderImageRenderer | undefined;

  /** Files larger than this are never read into memory; 0 means no limit. */
  declare maxReadSize: number;

  /** Capture buttons to offer. */
  declare captureModes: WarFileUploaderCaptureKind[];

  /** Replaces `navigator.mediaDevices`. */
  declare mediaDevices: WarFileUploaderMediaDevices | undefined;

  /** Longest recording in milliseconds; 0 means no limit. */
  declare maxRecordingTime: number;

  /** Hands uploads to Background Fetch when a service worker allows it. */
  declare background: boolean;

  declare backgroundRegistration: () => Promise<
    WarFileUploaderBackgroundRegistration | undefined
  >;

  /** Renders only this many rows of a long list; 0 renders all. */
  declare virtualRows: number;

  /** Height of one virtual row in pixels. */
  declare rowHeight: number;

  /** Clock used for names and speed limits. */
  declare now: () => number;

  declare generateId: (() => string) | undefined;

  declare private dialog: WarFileUploaderDialog | undefined;

  declare private scrolled: number;

  declare announce: boolean;

  declare announceLevel: 'all' | 'errors';

  declare private announcement: string;

  declare private rejected: WarFileUploaderReject[];

  declare private dragging: boolean;

  declare private pageDragging: boolean;

  private readonly i18n = new LocalizeController(this);

  /** Message lookup: overrides, then built-ins, then the pseudo-locale. */
  private t(key: string, params: Record<string, string> = {}): string { return t(getFileUploaderHost(this), key, params); }

  /** Replaces texts at run time. */
  setMessages(messages: Record<string, string>): void { setMessages(getFileUploaderHost(this), messages); }

  /** Style tokens this component reads, with their current values. */
  exportTokens(): Record<string, string> { return exportTokens(getFileUploaderHost(this)); }

  private displayName(item: WarFileUploaderItem): string { return displayName(getFileUploaderHost(this), item); }

  private readonly runs = new Map<
    string,
    {
      ctrl: AbortController;
      offset: number;
      stop: 'pause' | 'cancel' | 'offline' | undefined;
    }
  >();

  private problem = '';

  private readonly undoTimers = new Map<
    string,
    ReturnType<typeof setTimeout>
  >();

  private readonly offsets = new Map<string, number>();

  private readonly uid = `war-file-uploader-${++nextId}`;

  constructor() {
    super();
    this.accept = '';
    this.multiple = false;
    this.disabled = false;
    this.label = '';
    this.hint = '';
    this.items = [];
    this.maxSize = 0;
    this.minSize = 0;
    this.allowEmpty = true;
    this.maxFiles = 0;
    this.maxTotalSize = 0;
    this.maxSizeByType = {};
    this.sniffType = false;
    this.namePattern = '';
    this.sanitizeNames = false;
    this.duplicates = 'allow';
    this.pasteFiles = false;
    this.pageDrop = false;
    this.directory = false;
    this.ignorePatterns = [];
    this.capture = '';
    this.warnSize = 0;
    this.validators = [];
    this.imageRules = {};
    this.mediaRules = {};
    this.documentRules = {};
    this.confirm = undefined;
    this.initialFiles = [];
    this.action = '';
    this.method = 'POST';
    this.headers = {};
    this.fields = {};
    this.transport = undefined;
    this.signer = undefined;
    this.chunked = false;
    this.chunkSize = 1_000_000;
    this.retries = 0;
    this.backoff = 500;
    this.retryOn = RETRY_STATUSES;
    this.concurrency = 3;
    this.autoUpload = true;
    this.timeout = 0;
    this.stallTimeout = 0;
    this.maxSpeed = 0;
    this.checksum = '';
    this.resumable = false;
    this.resumeKey = '';
    this.networkAware = false;
    this.offline = false;
    this.summary = false;
    this.sortBy = '';
    this.sortable = false;
    this.groups = [];
    this.metadataFields = [];
    this.selectable = false;
    this.layout = 'list';
    this.hideAfter = 0;
    this.persistQueue = '';
    this.pendingGroup = undefined;
    this.density = 'comfortable';
    this.size = 'md';
    this.theme = '';
    this.dropzoneStyle = 'dashed';
    this.progressStyle = 'bar';
    this.itemTemplate = undefined;
    this.messages = {};
    this.locale = '';
    this.sizeUnits = 'si';
    this.numberingSystem = '';
    this.dateFormat = 'medium';
    this.timeZone = '';
    this.truncate = '';
    this.maxNameLength = 0;
    this.normalizeName = false;
    this.pseudoLocale = false;
    this.typeNames = {};
    this.showTypes = false;
    this.showDates = false;
    this.motion = 'auto';
    this.touchTargets = false;
    this.buildRequest = undefined;
    this.getToken = undefined;
    this.responseMapper = undefined;
    this.onRemove = undefined;
    this.undoWindow = 0;
    this.name = '';
    this.required = false;
    this.blockSubmit = false;
    this.security = 'off';
    this.scanHook = undefined;
    this.requireConsent = false;
    this.consent = false;
    this.existingFiles = [];
    this.openMode = 'download';
    this.targets = {};
    this.route = undefined;
    this.quota = 0;
    this.usedBytes = 0;
    this.previews = false;
    this.editable = false;
    this.processing = undefined;
    this.imageRenderer = undefined;
    this.maxReadSize = 0;
    this.captureModes = [];
    this.mediaDevices = undefined;
    this.maxRecordingTime = 0;
    this.background = false;
    this.backgroundRegistration = defaultRegistration;
    this.virtualRows = 0;
    this.rowHeight = 40;
    this.now = () => Date.now();
    this.generateId = undefined;
    this.dialog = undefined;
    this.scrolled = 0;
    this.announce = false;
    this.announceLevel = 'all';
    this.announcement = '';
    this.rejected = [];
    this.dragging = false;
    this.pageDragging = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const doc = this.ownerDocument;
    const paste = (event: ClipboardEvent): void => {
      if (!this.pasteFiles) return;
      const files = Array.from(event.clipboardData?.files ?? []).map((f, i) =>
        f.name && f.name !== 'image.png'
          ? f
          : renameFile(
              f,
              `pasted-${String(this.now())}-${String(i + 1)}.${f.type.split('/')[1] ?? 'bin'}`,
            ),
      );
      if (files.length === 0) return;
      event.preventDefault();
      this.addFiles(files);
    };
    const over = (event: DragEvent): void => {
      if (!this.pageDrop || this.disabled) return;
      if (!event.dataTransfer?.types.includes('Files')) return;
      event.preventDefault();
      this.pageDragging = true;
    };
    const end = (): void => {
      this.pageDragging = false;
    };
    const drop = (event: DragEvent): void => {
      if (!this.pageDrop) return;
      if (!event.dataTransfer?.types.includes('Files')) return;
      event.preventDefault();
      this.pageDragging = false;
      this.addFiles(Array.from(event.dataTransfer.files));
    };
    const leave = (event: DragEvent): void => {
      if (event.relatedTarget === null) end();
    };
    this.addEventListener('paste', paste);
    doc.addEventListener('dragover', over);
    doc.addEventListener('dragleave', leave);
    doc.addEventListener('drop', drop);
    this.disposables.add(() => {
      this.removeEventListener('paste', paste);
      doc.removeEventListener('dragover', over);
      doc.removeEventListener('dragleave', leave);
      doc.removeEventListener('drop', drop);
      // A move reconnects at once; only a real removal releases resources.
      queueMicrotask(() => {
        if (!this.isConnected) this.release();
      });
    });
  }

  private readonly objectUrls = new Map<Blob, string>();

  private readonly errors: { source: string; message: string }[] = [];

  private recorder: { stop(): void } | undefined;

  private captureTicket = 0;

  private returnFocus: HTMLElement | null = null;

  private urlFor(file: Blob): string { return urlFor(getFileUploaderHost(this), file); }

  /** Frees object URLs that no row needs any more. */
  private pruneUrls(): void { pruneUrls(getFileUploaderHost(this)); }

  /** Aborts uploads, stops devices and clears timers and object URLs. */
  release(): void { release(getFileUploaderHost(this)); }

  /** Runs host code so that its mistakes stay inside one row. */
  private report(source: string, error: unknown): string { return report(getFileUploaderHost(this), source, error); }

  /** Local snapshot for bug reports. Nothing is sent anywhere. */
  getDiagnostics(): WarFileUploaderDiagnostics { return getDiagnostics(getFileUploaderHost(this)); }

  /** Resolves when no row is being checked or uploaded. */
  async whenIdle(): Promise<void> { return whenIdle(getFileUploaderHost(this)); }

  /** Adds a long list in slices and lets the page paint between them. */
  async addInBatches(files: readonly File[], size = 50): Promise<void> { return addInBatches(getFileUploaderHost(this), files, size); }

  private readable(file: Blob): boolean { return readable(getFileUploaderHost(this), file); }

  /** EXIF and text blocks of one row. */
  async metadataOf(id: string): Promise<WarFileUploaderMetadata | undefined> { return metadataOf(getFileUploaderHost(this), id); }

  private async open(next: WarFileUploaderDialog): Promise<void> { return open(getFileUploaderHost(this), next); }

  /** Closes the preview, editor or capture dialog. */
  closeDialog(): void { closeDialog(getFileUploaderHost(this)); }

  /** Opens the viewer on one row. */
  async preview(id: string): Promise<void> { return preview(getFileUploaderHost(this), id); }

  private step(delta: number): void { step(getFileUploaderHost(this), delta); }

  /** Opens the crop, rotate and adjust editor on an image row. */
  edit(id: string): void { edit(getFileUploaderHost(this), id); }

  /** Draws an image row again with `ops` and replaces its file. */
  async applyImageOps(id: string, ops: WarFileUploaderImageOps): Promise<void> { return applyImageOps(getFileUploaderHost(this), id, ops); }

  /** Asks for the device and opens the capture dialog. */
  async openCapture(kind: WarFileUploaderCaptureKind): Promise<void> { return openCapture(getFileUploaderHost(this), kind); }

  private async captureAction(action: 'shot' | 'record' | 'stop' | 'retake' | 'use',): Promise<void> { return captureAction(getFileUploaderHost(this), action); }

  /** Reads the results of uploads that finished while the page was away. */
  async restoreBackground(): Promise<void> { return restoreBackground(getFileUploaderHost(this)); }

  private backgroundRow(key: string, result: '' | 'success' | 'failure',): string { return backgroundRow(getFileUploaderHost(this), key, result); }

  get validity(): ValidityState | undefined { return validity(getFileUploaderHost(this)); }

  checkValidity(): boolean { return checkValidity(getFileUploaderHost(this)); }

  reportValidity(): boolean { return reportValidity(getFileUploaderHost(this)); }

  private reported = '[]';

  /** Server ids of finished files, as submitted with a form. */
  get value(): string[] { return value(getFileUploaderHost(this)); }

  /** Assigning an empty value empties the list, as a form reset does. */
  set value(next: readonly string[] | string) { setValue(getFileUploaderHost(this), next); }

  /** Downloads or opens a stored file, following `openMode`. */
  download(id: string): void { download(getFileUploaderHost(this), id); }

  override updated(changed: Map<string, unknown>): void { updated(getFileUploaderHost(this), changed); }

  protected override firstUpdated(): void { firstUpdated(getFileUploaderHost(this)); }

  override focus(options?: FocusOptions): void { focus(getFileUploaderHost(this), options); }

  /** Moves focus to the first message about a refused file. */
  focusFirstError(): void { focusFirstError(getFileUploaderHost(this)); }

  private readonly onListKey = (event: KeyboardEvent): void => onListKey(getFileUploaderHost(this), event);

  /** Opens the system file dialog. */
  browse(group?: string): void { browse(getFileUploaderHost(this), group); }

  /** Validates and adds files, as the picker and the drop zone do. */
  addFiles(files: readonly File[], group?: string): void {
    if (this.disabled || files.length === 0) return;
    if (!this.emit('beforeadd', { files }, { cancelable: true })) return;
    const base = this.multiple ? this.items : [];
    const rejected: WarFileUploaderReject[] = [];
    const added: File[] = [];
    const taken = new Set(base.map((i) => i.name));
    const seen = new Set(
      base.flatMap((i) => (i.file ? [fingerprint(i.file)] : [])),
    );
    let total = base.reduce((sum, i) => sum + (i.size ?? 0), 0);
    const reject = (
      file: File,
      reason: WarFileUploaderReject['reason'],
      key: string,
      params: Record<string, string> = {},
    ): void => {
      rejected.push({
        file,
        reason,
        message: this.t(key, { name: file.name, ...params }),
      });
    };
    for (const original of files) {
      if (this.directory && matchesPattern(original.name, this.ignorePatterns))
        continue;
      let file = this.sanitizeNames
        ? renameFile(original, sanitizeName(original.name))
        : original;
      const limit = this.limitFor(file);
      const accept =
        this.groups.find((g) => g.id === group)?.accept ?? this.accept;
      if (this.security === 'strict' && isDangerousName(file.name))
        reject(file, 'name', 'fileBadName');
      else if (
        this.quota > 0 &&
        this.usedBytes + total + file.size > this.quota
      )
        reject(file, 'total', 'fileTotalBig', { max: formatSize(this.quota) });
      else if (!accepts(file, accept)) reject(file, 'type', 'fileBadType');
      else if (!this.multiple && added.length > 0)
        reject(file, 'count', 'fileOnlyOne');
      else if (this.maxFiles > 0 && base.length + added.length >= this.maxFiles)
        reject(file, 'count', 'fileTooMany', { max: String(this.maxFiles) });
      else if (!this.allowEmpty && file.size === 0)
        reject(file, 'empty', 'fileEmpty');
      else if (this.minSize > 0 && file.size < this.minSize)
        reject(file, 'size', 'fileTooSmall', { min: formatSize(this.minSize) });
      else if (limit > 0 && file.size > limit)
        reject(file, 'size', 'fileTooBig', { max: formatSize(limit) });
      else if (this.maxTotalSize > 0 && total + file.size > this.maxTotalSize)
        reject(file, 'total', 'fileTotalBig', {
          max: formatSize(this.maxTotalSize),
        });
      else if (
        this.namePattern &&
        !new RegExp(this.namePattern).test(file.name)
      )
        reject(file, 'name', 'fileBadName');
      else {
        if (this.duplicates !== 'allow' && seen.has(fingerprint(file))) {
          if (this.duplicates === 'skip') {
            reject(file, 'duplicate', 'fileDuplicate');
            continue;
          }
          if (this.duplicates === 'rename')
            file = renameFile(file, uniqueName(file.name, taken));
        }
        seen.add(fingerprint(file));
        taken.add(file.name);
        total += file.size;
        added.push(file);
      }
    }
    this.rejected = rejected;
    if (rejected.length > 0) this.emit('files-reject', { rejected });
    if (added.length === 0) return;
    const checks = added.map((file) => {
      const check = this.asyncChecks(file);
      const options = this.processing;
      if (!options || !this.readable(file)) return check;
      return (async () => {
        const failure = await check;
        if (failure) return failure;
        // Rows exist by now: `check` is awaited after they are added.
        await Promise.resolve();
        try {
          const { processFile } = await import('./processing.js');
          const out = await processFile(file, options, this.imageRenderer);
          const row = this.items.find((i) => i.file === file);
          if (row && out !== file) {
            this.updateItem(row.id, {
              file: out,
              name: out.name,
              size: out.size,
            });
            this.emit('file-processed', {
              id: row.id,
              before: file.size,
              after: out.size,
            });
          }
        } catch (error) {
          // The original file is still good to send.
          this.report('processing', error);
        }
        return undefined;
      })();
    });
    const items: WarFileUploaderItem[] = added.map((file, i) => {
      const item: WarFileUploaderItem = {
        id: this.generateId?.() ?? `${this.uid}-${++nextId}`,
        name: file.name,
        size: file.size,
        file,
        status: checks[i] ? 'checking' : 'pending',
      };
      if (group) item.group = group;
      const path = (file as File & { webkitRelativePath?: string })
        .webkitRelativePath;
      if (path) item.path = path;
      return item;
    });
    this.items = this.multiple ? [...this.items, ...items] : items;
    this.emit('files-add', { files: added, items });
    items.forEach((item, i) => {
      const check = checks[i];
      if (!check) return;
      void check.then((failure) => {
        // The row may have been removed while it was being checked.
        const row = this.items.find((x) => x.id === item.id);
        if (!row) return;
        if (failure) {
          this.items = this.items.filter((x) => x.id !== item.id);
          const entry = { file: added[i] as File, ...failure };
          this.rejected = [...this.rejected, entry];
          this.emit('files-reject', { rejected: [entry] });
        } else {
          this.updateItem(item.id, { status: 'pending' });
          this.pump();
        }
      });
    });
    this.pump();
  }

  override willUpdate(changed: Map<string, unknown>): void { willUpdate(getFileUploaderHost(this), changed); }

  private announceChange(before: WarFileUploaderItem[] | undefined): void { announceChange(getFileUploaderHost(this), before); }

  private get uploads(): boolean { return uploads(getFileUploaderHost(this)); }

  /** Starts as many waiting rows as `concurrency` allows, highest priority first. */
  private pump(): void { pump(getFileUploaderHost(this)); }

  private startPending(): void { startPending(getFileUploaderHost(this)); }

  /** Starts one row now, or all waiting rows when no id is given. */
  start(id?: string): void { start(getFileUploaderHost(this), id); }

  /** Starts every waiting row, ignoring `concurrency`. */
  uploadAll(): void { uploadAll(getFileUploaderHost(this)); }

  /** Stops the request of one row; `resume` continues from the last part. */
  pause(id: string): void { pause(getFileUploaderHost(this), id); }

  resume(id: string): void { resume(getFileUploaderHost(this), id); }

  /** Aborts the request and marks the row as failed. */
  cancel(id: string): void { cancel(getFileUploaderHost(this), id); }

  private resumeStorageKey(item: WarFileUploaderItem): string { return resumeStorageKey(getFileUploaderHost(this), item); }

  private async run(id: string): Promise<void> { return run(getFileUploaderHost(this), id); }

  private limitFor(file: File): number { return limitFor(getFileUploaderHost(this), file); }

  /** Asynchronous checks; undefined when the file needs none. */
  private asyncChecks(file: File,): Promise<Omit<WarFileUploaderReject, 'file'> | undefined> | undefined { return asyncChecks(getFileUploaderHost(this), file); }

  /** Fetches a file from a URL and adds it. */
  async addFromUrl(url: string): Promise<void> { return addFromUrl(getFileUploaderHost(this), url); }

  /** Swaps the file of one row for a new file. */
  replace(id: string, file: File): void { replace(getFileUploaderHost(this), id, file); }

  /** Totals over the whole list. */
  get summaryData(): QueueSummary { return summaryData(getFileUploaderHost(this)); }

  /** Rows that are ticked. */
  get selection(): WarFileUploaderItem[] { return selection(getFileUploaderHost(this)); }

  /** Orders the list by `sortBy` and reports the new order. */
  sort(key: SortKey = this.sortBy): void { sort(getFileUploaderHost(this), key); }

  moveUp(id: string): void { moveUp(getFileUploaderHost(this), id); }

  moveDown(id: string): void { moveDown(getFileUploaderHost(this), id); }

  private move(id: string, delta: number): void { move(getFileUploaderHost(this), id, delta); }

  selectAll(selected = true): void { selectAll(getFileUploaderHost(this), selected); }

  /** Removes every ticked row. */
  removeSelected(): void { removeSelected(getFileUploaderHost(this)); }

  retrySelected(): void { retrySelected(getFileUploaderHost(this)); }

  /** Sets metadata on several rows at once; all rows when `ids` is omitted. */
  bulkEdit(patch: Record<string, string>, ids?: readonly string[]): void { bulkEdit(getFileUploaderHost(this), patch, ids); }

  /** Group ids that are required and still empty. */
  get missingGroups(): string[] { return missingGroups(getFileUploaderHost(this)); }

  /** Changes the status, progress or error of one row. */
  updateItem(id: string, patch: Partial<WarFileUploaderItem>): void { updateItem(getFileUploaderHost(this), id, patch); }

  /** Removes one row. */
  removeItem(id: string): void { removeItem(getFileUploaderHost(this), id); }

  /** Restores a row removed during `undoWindow`. */
  undo(id: string): void { undo(getFileUploaderHost(this), id); }

  private finishRemove(id: string): void { finishRemove(getFileUploaderHost(this), id); }

  /** Puts a failed row back to pending and asks the application to retry. */
  retry(id: string): void { retry(getFileUploaderHost(this), id); }

  /** Empties the list and the rejection messages. */
  clear(): void { clear(getFileUploaderHost(this)); }

  private readonly onChange = (event: Event): void => onChange(getFileUploaderHost(this), event);

  private readonly onDragOver = (event: DragEvent): void => onDragOver(getFileUploaderHost(this), event);

  private readonly onDragLeave = (): void => onDragLeave(getFileUploaderHost(this));

  private readonly onDrop = (event: DragEvent): void => onDrop(getFileUploaderHost(this), event);

  private renderItem(item: WarFileUploaderItem) { return renderItem(getFileUploaderHost(this), item); }

  private renderName(item: WarFileUploaderItem) { return renderName(getFileUploaderHost(this), item); }

  private renderThumb(item: WarFileUploaderItem) { return renderThumb(getFileUploaderHost(this), item); }

  private renderDialog() { return renderDialog(getFileUploaderHost(this)); }

  private readonly onDialogKey = (event: KeyboardEvent): void => onDialogKey(getFileUploaderHost(this), event);

  private renderQuota() { return renderQuota(getFileUploaderHost(this)); }

  private renderSummary() { return renderSummary(getFileUploaderHost(this)); }

  private renderLists() { return renderLists(getFileUploaderHost(this)); }

  override render() { return render(getFileUploaderHost(this)); }
}

defineWarElement('file-uploader', WarFileUploader);
