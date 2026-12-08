import { html, nothing, type CSSResultGroup } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { uploaderStyles } from './styles.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  accepts,
  fingerprint,
  formatSize,
  inspectPdf,
  matchesPattern,
  renameFile,
  sanitizeName,
  sniffType,
  uniqueName,
} from './logic.js';
import {
  formatBytes,
  formatDate,
  pseudo,
  truncateMiddle,
  typeLabels,
} from './format.js';
import {
  moveItem,
  restore,
  serialize,
  sortItems,
  summarize,
  type QueueSummary,
  type SortKey,
} from './queue.js';
import {
  UploadError,
  checksum as digest,
  planChunks,
  RETRY_STATUSES,
  sendWithRetry,
  sleep,
  xhrTransport,
  type Transport,
  type UploadRequest,
} from './upload.js';
import {
  isDangerousName,
  mapResponse,
  quotaState,
  withToken,
  type MappedResult,
} from './server.js';

/** One row of the file list. The application owns the upload and updates it. */
export interface WarFileUploaderItem {
  id: string;
  name: string;
  size?: number;
  file?: File;
  status: 'checking' | 'pending' | 'uploading' | 'paused' | 'done' | 'error';
  /** Higher numbers upload first. */
  priority?: number;
  /** What the server answered. */
  response?: unknown;
  /** Hex digest when `checksum` is set. */
  checksum?: string;
  /** Retries used by the last attempt. */
  attempts?: number;
  group?: string;
  /** Values of `metadataFields`, sent with the file. */
  meta?: Record<string, string>;
  selected?: boolean;
  hidden?: boolean;
  /** Mapped server answer. */
  result?: MappedResult;
  /** Address of a stored file. */
  url?: string;
  /** The row came from the server, not from the picker. */
  existing?: boolean;
  /** Path relative to a dropped or picked folder. */
  path?: string;
  /** Percent from 0 to 100; omit while uploading for an indeterminate bar. */
  progress?: number;
  error?: string;
}

/** A file that was not added, with the reason. */
export interface WarFileUploaderReject {
  file: File;
  reason:
    | 'type'
    | 'count'
    | 'size'
    | 'empty'
    | 'total'
    | 'duplicate'
    | 'name'
    | 'mismatch'
    | 'custom'
    | 'image'
    | 'media'
    | 'document';
  message: string;
}

export type WarFileUploaderTransport = Transport;
export type WarFileUploaderRequest = UploadRequest;
export type WarFileUploaderResult = MappedResult;

let nextId = 0;

/** Custom properties the uploader reads. */
const STATUS_KEYS = {
  checking: 'fileChecking',
  paused: 'filePaused',
  pending: 'filePending',
  uploading: 'fileUploading',
  done: 'fileDone',
  error: 'fileError',
} as const;

export const TOKENS = [
  '--war-uploader-radius',
  '--war-uploader-border-color',
  '--war-uploader-accent',
  '--war-uploader-surface',
  '--war-uploader-row-gap',
  '--war-uploader-font-size',
];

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

  static override properties = {
    accept: {},
    multiple: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    label: {},
    hint: {},
    items: { attribute: false },
    maxSize: { type: Number },
    minSize: { type: Number },
    allowEmpty: { type: Boolean },
    maxFiles: { type: Number },
    maxTotalSize: { type: Number },
    maxSizeByType: { attribute: false },
    sniffType: { type: Boolean },
    namePattern: {},
    sanitizeNames: { type: Boolean },
    duplicates: {},
    pasteFiles: { type: Boolean },
    pageDrop: { type: Boolean, reflect: true },
    directory: { type: Boolean },
    ignorePatterns: { attribute: false },
    capture: {},
    warnSize: { type: Number },
    validators: { attribute: false },
    imageRules: { attribute: false },
    mediaRules: { attribute: false },
    documentRules: { attribute: false },
    confirm: { attribute: false },
    initialFiles: { attribute: false },
    action: {},
    method: {},
    headers: { attribute: false },
    fields: { attribute: false },
    transport: { attribute: false },
    signer: { attribute: false },
    chunked: { type: Boolean },
    chunkSize: { type: Number },
    retries: { type: Number },
    backoff: { type: Number },
    retryOn: { attribute: false },
    concurrency: { type: Number },
    autoUpload: { type: Boolean },
    timeout: { type: Number },
    stallTimeout: { type: Number },
    maxSpeed: { type: Number },
    checksum: {},
    resumable: { type: Boolean },
    resumeKey: {},
    networkAware: { type: Boolean },
    offline: { type: Boolean, reflect: true },
    summary: { type: Boolean },
    sortBy: {},
    sortable: { type: Boolean },
    groups: { attribute: false },
    metadataFields: { attribute: false },
    selectable: { type: Boolean },
    layout: { reflect: true },
    hideAfter: { type: Number },
    persistQueue: {},
    density: { reflect: true },
    size: { reflect: true },
    theme: { reflect: true },
    dropzoneStyle: { attribute: 'dropzone-style', reflect: true },
    progressStyle: { attribute: 'progress-style', reflect: true },
    itemTemplate: { attribute: false },
    messages: { attribute: false },
    locale: {},
    sizeUnits: { attribute: 'size-units' },
    numberingSystem: { attribute: 'numbering-system' },
    dateFormat: { attribute: 'date-format' },
    timeZone: { attribute: 'time-zone' },
    truncate: {},
    maxNameLength: { type: Number },
    normalizeName: { type: Boolean },
    pseudoLocale: { type: Boolean },
    typeNames: { attribute: false },
    showTypes: { type: Boolean },
    showDates: { type: Boolean },
    motion: { reflect: true },
    touchTargets: { type: Boolean, reflect: true, attribute: 'touch-targets' },
    buildRequest: { attribute: false },
    getToken: { attribute: false },
    responseMapper: { attribute: false },
    onRemove: { attribute: false },
    undoWindow: { type: Number },
    name: {},
    required: { type: Boolean, reflect: true },
    blockSubmit: { type: Boolean },
    security: {},
    scanHook: { attribute: false },
    requireConsent: { type: Boolean },
    consent: { type: Boolean },
    existingFiles: { attribute: false },
    openMode: {},
    targets: { attribute: false },
    route: { attribute: false },
    quota: { type: Number },
    usedBytes: { type: Number },
    announce: { type: Boolean },
    announceLevel: { attribute: 'announce-level' },
    announcement: { state: true },
    rejected: { state: true },
    dragging: { state: true },
    pageDragging: { state: true },
  };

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
  declare announce: boolean;
  declare announceLevel: 'all' | 'errors';
  declare private announcement: string;
  declare private rejected: WarFileUploaderReject[];
  declare private dragging: boolean;
  declare private pageDragging: boolean;

  private readonly i18n = new LocalizeController(this);

  /** Message lookup: overrides, then built-ins, then the pseudo-locale. */
  private t(key: string, params: Record<string, string> = {}): string {
    const own = this.messages[key];
    const text =
      own === undefined
        ? this.i18n.message(key, params)
        : own.replace(/\{(\w+)\}/g, (m, k: string) => params[k] ?? m);
    return this.pseudoLocale ? pseudo(text) : text;
  }

  /** Replaces texts at run time. */
  setMessages(messages: Record<string, string>): void {
    this.messages = { ...this.messages, ...messages };
  }

  /** Style tokens this component reads, with their current values. */
  exportTokens(): Record<string, string> {
    const style = getComputedStyle(this);
    return Object.fromEntries(
      TOKENS.map((t) => [t, style.getPropertyValue(t).trim()]),
    );
  }

  private displayName(item: WarFileUploaderItem): string {
    let name = item.path ?? item.name;
    if (this.normalizeName) name = name.normalize('NFC');
    if (this.maxNameLength > 0 || this.truncate === 'middle')
      name = truncateMiddle(name, this.maxNameLength || 24);
    return name;
  }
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
              `pasted-${String(Date.now())}-${String(i + 1)}.${f.type.split('/')[1] ?? 'bin'}`,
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
    });
  }

  get validity(): ValidityState | undefined {
    return this.internals?.validity;
  }

  checkValidity(): boolean {
    return this.internals?.checkValidity() ?? this.problem === '';
  }

  reportValidity(): boolean {
    return this.internals?.reportValidity() ?? true;
  }

  /** Server ids of finished files, as submitted with a form. */
  get value(): string[] {
    return this.items.flatMap((i) =>
      i.status === 'done' ? [i.result?.id ?? i.id] : [],
    );
  }

  /** Assigning an empty value empties the list, as a form reset does. */
  set value(next: readonly string[] | string) {
    if (next.length === 0 && this.value.length > 0) this.items = [];
  }

  /** Downloads or opens a stored file, following `openMode`. */
  download(id: string): void {
    const item = this.items.find((i) => i.id === id);
    const href =
      item?.url ?? (item?.file ? URL.createObjectURL(item.file) : '');
    if (!item || !href) return;
    const a = this.ownerDocument.createElement('a');
    a.href = href;
    if (this.openMode === 'download') a.download = item.name;
    else {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    a.click();
  }

  override updated(changed: Map<string, unknown>): void {
    if (changed.has('existingFiles') && this.existingFiles.length > 0) {
      const have = new Set(this.items.map((i) => i.id));
      this.items = [
        ...this.existingFiles
          .filter((e) => !have.has(e.id))
          .map((e) => ({ ...e, status: 'done' as const, existing: true })),
        ...this.items,
      ];
    }
    if (
      changed.has('items') ||
      changed.has('required') ||
      changed.has('blockSubmit')
    ) {
      const data = new FormData();
      for (const id of this.value) data.append(this.name || 'files', id);
      this.internals?.setFormValue(this.name ? data : null);
      const busy =
        this.blockSubmit &&
        this.items.some(
          (i) =>
            i.status === 'uploading' ||
            i.status === 'pending' ||
            i.status === 'checking',
        );
      const flags: ValidityStateFlags = busy
        ? { customError: true }
        : this.required && this.value.length === 0
          ? { valueMissing: true }
          : {};
      this.problem = busy
        ? this.t('fileUploading')
        : flags.valueMissing
          ? this.t('fileBrowse')
          : '';
      this.internals?.setValidity(flags, this.problem);
    }
    if (changed.has('items') && this.quota > 0) {
      const q = quotaState(
        this.quota,
        this.usedBytes + this.items.reduce((n, i) => n + (i.size ?? 0), 0),
      );
      if (q.warning) this.emit('quotawarning', q);
    }
    if (changed.has('consent') && changed.get('consent') !== undefined) {
      this.emit('consentchange', { consent: this.consent });
      this.pump();
    }
    if (this.persistQueue && changed.has('items'))
      localStorage.setItem(this.persistQueue, serialize(this.items));
    if (changed.has('sortBy') && this.sortBy) this.sort();
  }

  protected override firstUpdated(): void {
    if (this.persistQueue && this.items.length === 0)
      this.items = restore(
        localStorage.getItem(this.persistQueue),
        this.t('fileLost'),
      );
    if (this.initialFiles.length > 0) this.addFiles(this.initialFiles);
  }

  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector<HTMLElement>('.dropzone')?.focus(options);
  }

  /** Moves focus to the first message about a refused file. */
  focusFirstError(): void {
    this.shadowRoot
      ?.querySelector<HTMLElement>('[role="alert"] [part="error"]')
      ?.focus();
  }

  private readonly onListKey = (event: KeyboardEvent): void => {
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const rows = Array.from(
      this.shadowRoot?.querySelectorAll<HTMLElement>('li') ?? [],
    );
    const own = (event.target as HTMLElement).closest('li');
    const current = own ? rows.indexOf(own) : -1;
    if (rows.length === 0) return;
    event.preventDefault();
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? rows.length - 1
          : Math.max(
              0,
              Math.min(
                rows.length - 1,
                current + (event.key === 'ArrowDown' ? 1 : -1),
              ),
            );
    rows[next]?.focus();
  };

  /** Opens the system file dialog. */
  browse(group?: string): void {
    this.pendingGroup = group;
    if (!this.disabled)
      this.shadowRoot?.querySelector<HTMLInputElement>('input')?.click();
  }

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
    const checks = added.map((file) => this.asyncChecks(file));
    const items: WarFileUploaderItem[] = added.map((file, i) => {
      const item: WarFileUploaderItem = {
        id: `${this.uid}-${++nextId}`,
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

  override willUpdate(changed: Map<string, unknown>): void {
    if (changed.has('items') && this.announce)
      this.announceChange(
        changed.get('items') as WarFileUploaderItem[] | undefined,
      );
    this.dataset.state = this.items.some((i) => i.status === 'uploading')
      ? 'uploading'
      : this.items.some((i) => i.status === 'error')
        ? 'error'
        : this.dragging
          ? 'dragging'
          : this.items.length > 0
            ? 'has-files'
            : 'idle';
    if (changed.has('offline') && this.networkAware) {
      if (this.offline) {
        for (const [id, run] of this.runs) {
          run.stop = 'offline';
          run.ctrl.abort();
          this.updateItem(id, { status: 'pending' });
        }
      } else this.pump();
    }
  }

  private announceChange(before: WarFileUploaderItem[] | undefined): void {
    const prev = new Map((before ?? []).map((i) => [i.id, i.status]));
    const lines: string[] = [];
    for (const item of this.items) {
      if (prev.get(item.id) === item.status) continue;
      if (this.announceLevel === 'errors' && item.status !== 'error') continue;
      lines.push(`${item.name}: ${this.t(STATUS_KEYS[item.status])}`);
    }
    // Bursts become one message instead of one per file.
    if (lines.length > 0)
      this.announcement =
        lines.length > 3
          ? `${String(lines.length)} ${this.t('fileList')}`
          : lines.join('. ');
  }

  private get uploads(): boolean {
    return (
      this.action !== '' ||
      this.signer !== undefined ||
      this.transport !== undefined
    );
  }

  /** Starts as many waiting rows as `concurrency` allows, highest priority first. */
  private pump(): void {
    if (!this.uploads || !this.autoUpload || this.disabled) return;
    this.startPending();
  }

  private startPending(): void {
    if (this.networkAware && this.offline) return;
    if (this.requireConsent && !this.consent) return;
    const running = this.items.filter((i) => i.status === 'uploading').length;
    const waiting = this.items
      .filter((i) => i.status === 'pending' && i.file && !this.runs.has(i.id))
      .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
    for (const item of waiting.slice(
      0,
      Math.max(0, this.concurrency - running),
    )) {
      this.updateItem(item.id, { status: 'uploading' });
      void this.run(item.id);
    }
  }

  /** Starts one row now, or all waiting rows when no id is given. */
  start(id?: string): void {
    if (id === undefined) return this.startPending();
    const item = this.items.find((i) => i.id === id);
    if (!item?.file || this.runs.has(id)) return;
    this.updateItem(id, { status: 'uploading' });
    void this.run(id);
  }

  /** Starts every waiting row, ignoring `concurrency`. */
  uploadAll(): void {
    for (const item of this.items)
      if (item.status === 'pending' && item.file && !this.runs.has(item.id))
        this.start(item.id);
  }

  /** Stops the request of one row; `resume` continues from the last part. */
  pause(id: string): void {
    const run = this.runs.get(id);
    if (!run) return;
    run.stop = 'pause';
    run.ctrl.abort();
  }

  resume(id: string): void {
    const item = this.items.find((i) => i.id === id);
    if (item?.status !== 'paused') return;
    this.updateItem(id, { status: 'uploading' });
    void this.run(id);
  }

  /** Aborts the request and marks the row as failed. */
  cancel(id: string): void {
    const run = this.runs.get(id);
    if (!run) return;
    run.stop = 'cancel';
    run.ctrl.abort();
  }

  private resumeStorageKey(item: WarFileUploaderItem): string {
    return `war-uploader:${this.resumeKey}:${item.file ? fingerprint(item.file) : item.id}`;
  }

  private async run(id: string): Promise<void> {
    const find = () => this.items.find((i) => i.id === id);
    const first = find();
    const file = first?.file;
    if (!first || !file) return;
    const ctrl = new AbortController();
    const key = this.resumeStorageKey(first);
    let offset = this.offsets.get(id) ?? 0;
    if (offset === 0 && this.resumable)
      offset = Number(localStorage.getItem(key) ?? 0);
    const state = {
      ctrl,
      offset,
      stop: undefined as 'pause' | 'cancel' | 'offline' | undefined,
    };
    this.runs.set(id, state);
    if (!this.emit('beforeupload', { id, file }, { cancelable: true })) {
      this.runs.delete(id);
      this.updateItem(id, { status: 'pending' });
      return;
    }
    const base = this.transport ?? xhrTransport;
    const getToken = this.getToken;
    const build = this.buildRequest;
    const authed = getToken ? withToken(base, getToken) : base;
    const transport: Transport = build ? (r) => authed(build(r)) : authed;
    try {
      const fields: Record<string, string> = { ...this.fields };
      for (const [k, v] of Object.entries(first.meta ?? {}))
        fields[`meta.${k}`] = v;
      if (first.group) fields.group = first.group;
      if (this.checksum) {
        const sum = await digest(file, this.checksum);
        fields.checksum = sum;
        fields.checksumAlgorithm = this.checksum;
        this.updateItem(id, { checksum: sum });
      }
      const target = this.signer
        ? await this.signer(file)
        : {
            url: this.route
              ? (this.targets[this.route(file)] ?? this.action)
              : this.action,
            method: this.method,
            headers: this.headers,
          };
      const chunks = this.chunked
        ? planChunks(file.size, this.chunkSize)
        : planChunks(file.size, 0);
      let response: unknown;
      for (const chunk of chunks) {
        if (chunk.end <= offset && chunks.length > 1) continue;
        const began = Date.now();
        const result = await sendWithRetry(
          transport,
          (signal, progress): UploadRequest => ({
            url: target.url,
            method: target.method ?? this.method,
            headers: { ...target.headers },
            fields,
            name: file.name,
            body: file.slice(chunk.offset, chunk.end),
            ...(chunks.length > 1
              ? {
                  chunk: {
                    index: chunk.index,
                    count: chunks.length,
                    offset: chunk.offset,
                    total: file.size,
                  },
                }
              : {}),
            signal,
            onProgress: (loaded) => {
              progress(loaded);
              this.updateItem(id, {
                progress: Math.min(
                  100,
                  Math.round(
                    ((chunk.offset + loaded) / Math.max(1, file.size)) * 100,
                  ),
                ),
              });
            },
          }),
          {
            retries: this.retries,
            backoff: this.backoff,
            retryOn: this.retryOn,
            timeout: this.timeout,
            stallTimeout: this.stallTimeout,
            signal: ctrl.signal,
            onRetry: (attempt) => {
              this.updateItem(id, { attempts: attempt });
              this.emit('file-retrying', { id, attempt });
            },
          },
        );
        response = result.body;
        offset = chunk.end;
        this.offsets.set(id, offset);
        if (this.resumable) localStorage.setItem(key, String(offset));
        this.updateItem(id, {
          progress: Math.round((offset / Math.max(1, file.size)) * 100),
        });
        if (chunks.length > 1)
          this.emit('chunk-uploaded', {
            id,
            index: chunk.index,
            count: chunks.length,
          });
        if (this.maxSpeed > 0)
          await sleep(
            Math.max(
              0,
              ((chunk.end - chunk.offset) / this.maxSpeed) * 1000 -
                (Date.now() - began),
            ),
            ctrl.signal,
          );
      }
      this.offsets.delete(id);
      if (this.resumable) localStorage.removeItem(key);
      const result = mapResponse(response, this.responseMapper);
      this.updateItem(id, {
        status: 'done',
        progress: 100,
        response,
        result,
        ...(result.url ? { url: result.url } : {}),
      });
      this.emit('file-uploaded', { id, response });
      if (this.hideAfter > 0)
        setTimeout(() => {
          this.updateItem(id, { hidden: true });
        }, this.hideAfter);
      if (this.items.every((i) => i.status === 'done'))
        this.emit('complete', this.summaryData);
    } catch (error) {
      const stop = state.stop;
      if (stop === 'pause') this.updateItem(id, { status: 'paused' });
      else if (stop === 'offline') this.updateItem(id, { status: 'pending' });
      else {
        this.offsets.delete(id);
        const message =
          stop === 'cancel'
            ? 'Cancelled'
            : error instanceof UploadError
              ? error.message
              : 'Upload failed';
        this.updateItem(id, { status: 'error', error: message });
        this.emit('file-failed', { id, error: message });
      }
    } finally {
      this.runs.delete(id);
      this.pump();
    }
  }

  private limitFor(file: File): number {
    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();
    for (const [rule, max] of Object.entries(this.maxSizeByType)) {
      const r = rule.toLowerCase();
      if (
        r.startsWith('.')
          ? name.endsWith(r)
          : r.endsWith('/*')
            ? type.startsWith(r.slice(0, -1))
            : type === r
      )
        return max;
    }
    return this.maxSize;
  }

  /** Asynchronous checks; undefined when the file needs none. */
  private asyncChecks(
    file: File,
  ): Promise<Omit<WarFileUploaderReject, 'file'> | undefined> | undefined {
    const fail = (
      reason: WarFileUploaderReject['reason'],
      key: string,
      params: Record<string, string> = {},
    ) => ({
      reason,
      message: this.t(key, { name: file.name, ...params }),
    });
    const steps: (() => Promise<
      Omit<WarFileUploaderReject, 'file'> | undefined
    >)[] = [];
    const confirm = this.confirm;
    if (this.warnSize > 0 && file.size > this.warnSize && confirm) {
      steps.push(async () =>
        (await confirm(this.t('fileWarn', { name: file.name }), file))
          ? undefined
          : fail('custom', 'fileInvalid'),
      );
    }
    if (this.sniffType)
      steps.push(async () => {
        const real = await sniffType(file);
        const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
        const expected: Record<string, string> = {
          png: 'image/png',
          jpg: 'image/jpeg',
          jpeg: 'image/jpeg',
          gif: 'image/gif',
          pdf: 'application/pdf',
          zip: 'application/zip',
        };
        const want = expected[ext];
        return real !== undefined && want !== undefined && real !== want
          ? fail('mismatch', 'fileMismatch')
          : undefined;
      });
    const img = this.imageRules;
    if (Object.keys(img).length > 0 && file.type.startsWith('image/'))
      steps.push(async () => {
        const bmp = await createImageBitmap(file).catch(() => undefined);
        if (!bmp) return fail('image', 'fileInvalid');
        const { width: w, height: h } = bmp;
        bmp.close();
        const ratioOff =
          img.aspectRatio !== undefined &&
          Math.abs(w / h - img.aspectRatio) > 0.01;
        return (img.minWidth !== undefined && w < img.minWidth) ||
          (img.maxWidth !== undefined && w > img.maxWidth) ||
          (img.minHeight !== undefined && h < img.minHeight) ||
          (img.maxHeight !== undefined && h > img.maxHeight) ||
          ratioOff
          ? fail('image', 'fileInvalid')
          : undefined;
      });
    const max = this.mediaRules.maxDuration;
    if (max !== undefined && /^(video|audio)\//.test(file.type))
      steps.push(async () => {
        const media = this.ownerDocument.createElement(
          file.type.startsWith('video') ? 'video' : 'audio',
        );
        const url = URL.createObjectURL(file);
        const duration = await new Promise<number>((resolve) => {
          media.onloadedmetadata = () => {
            resolve(media.duration);
          };
          media.onerror = () => {
            resolve(0);
          };
          media.src = url;
        });
        URL.revokeObjectURL(url);
        return duration > max ? fail('media', 'fileInvalid') : undefined;
      });
    const doc = this.documentRules;
    if (
      (doc.maxPages !== undefined || doc.blockProtected) &&
      file.type === 'application/pdf'
    )
      steps.push(async () => {
        const info = await inspectPdf(file);
        return (doc.maxPages !== undefined && info.pages > doc.maxPages) ||
          (doc.blockProtected && info.protected)
          ? fail('document', 'fileInvalid')
          : undefined;
      });
    const scan = this.scanHook;
    if (scan)
      steps.push(async () =>
        (await scan(file)) ? undefined : fail('custom', 'fileInvalid'),
      );
    for (const validator of this.validators)
      steps.push(async () => {
        const message = await validator(file);
        return message === undefined
          ? undefined
          : { reason: 'custom' as const, message };
      });
    if (steps.length === 0) return undefined;
    return (async () => {
      for (const step of steps) {
        const failure = await step();
        if (failure) return failure;
      }
      return undefined;
    })();
  }

  /** Fetches a file from a URL and adds it. */
  async addFromUrl(url: string): Promise<void> {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${String(response.status)}`);
    const blob = await response.blob();
    const name =
      decodeURIComponent(
        new URL(url, this.ownerDocument.baseURI).pathname.split('/').pop() ??
          '',
      ) || 'download';
    this.addFiles([new File([blob], name, { type: blob.type })]);
  }

  /** Swaps the file of one row for a new file. */
  replace(id: string, file: File): void {
    this.items = this.items.map((item) =>
      item.id === id
        ? { ...item, name: file.name, size: file.size, file, status: 'pending' }
        : item,
    );
    this.emit('file-replace', { id, file });
  }

  /** Totals over the whole list. */
  get summaryData(): QueueSummary {
    return summarize(this.items);
  }

  /** Rows that are ticked. */
  get selection(): WarFileUploaderItem[] {
    return this.items.filter((i) => i.selected);
  }

  /** Orders the list by `sortBy` and reports the new order. */
  sort(key: SortKey = this.sortBy): void {
    this.items = sortItems(this.items, key);
    this.emit('files-reorder', { order: this.items.map((i) => i.id) });
  }

  moveUp(id: string): void {
    this.move(id, -1);
  }

  moveDown(id: string): void {
    this.move(id, 1);
  }

  private move(id: string, delta: number): void {
    const from = this.items.findIndex((i) => i.id === id);
    if (from < 0 || from + delta < 0 || from + delta >= this.items.length)
      return;
    this.items = moveItem(this.items, from, from + delta);
    this.emit('files-reorder', { order: this.items.map((i) => i.id) });
  }

  selectAll(selected = true): void {
    this.items = this.items.map((i) => ({ ...i, selected }));
  }

  /** Removes every ticked row. */
  removeSelected(): void {
    for (const item of this.selection) this.removeItem(item.id);
  }

  retrySelected(): void {
    for (const item of this.selection)
      if (item.status === 'error') this.retry(item.id);
  }

  /** Sets metadata on several rows at once; all rows when `ids` is omitted. */
  bulkEdit(patch: Record<string, string>, ids?: readonly string[]): void {
    this.items = this.items.map((i) =>
      !ids || ids.includes(i.id) ? { ...i, meta: { ...i.meta, ...patch } } : i,
    );
    this.emit('files-meta', { patch, ids: ids ?? this.items.map((i) => i.id) });
  }

  /** Group ids that are required and still empty. */
  get missingGroups(): string[] {
    return this.groups
      .filter((g) => g.required && !this.items.some((i) => i.group === g.id))
      .map((g) => g.id);
  }

  /** Changes the status, progress or error of one row. */
  updateItem(id: string, patch: Partial<WarFileUploaderItem>): void {
    this.items = this.items.map((item) =>
      item.id === id ? { ...item, ...patch, id } : item,
    );
  }

  /** Removes one row. */
  removeItem(id: string): void {
    this.cancel(id);
    const item = this.items.find((i) => i.id === id);
    if (item && this.undoWindow > 0) {
      this.updateItem(id, { hidden: true });
      this.emit('file-remove-pending', { id });
      this.undoTimers.set(
        id,
        setTimeout(() => {
          this.undoTimers.delete(id);
          this.finishRemove(id);
        }, this.undoWindow),
      );
      return;
    }
    this.finishRemove(id);
  }

  /** Restores a row removed during `undoWindow`. */
  undo(id: string): void {
    const timer = this.undoTimers.get(id);
    if (timer === undefined) return;
    clearTimeout(timer);
    this.undoTimers.delete(id);
    this.updateItem(id, { hidden: false });
    this.emit('file-remove-undone', { id });
  }

  private finishRemove(id: string): void {
    const item = this.items.find((i) => i.id === id);
    this.items = this.items.filter((i) => i.id !== id);
    if (item) void this.onRemove?.(item);
    this.emit('file-remove', { id });
    void this.updateComplete.then(() => {
      this.focus();
    });
  }

  /** Puts a failed row back to pending and asks the application to retry. */
  retry(id: string): void {
    this.items = this.items.map((item) => {
      if (item.id !== id) return item;
      const next: WarFileUploaderItem = { ...item, status: 'pending' };
      delete next.error;
      delete next.progress;
      return next;
    });
    this.emit('file-retry', { id });
    this.pump();
  }

  /** Empties the list and the rejection messages. */
  clear(): void {
    this.items = [];
    this.rejected = [];
    this.emit('files-clear', undefined);
    void this.updateComplete.then(() => {
      this.focus();
    });
  }

  private readonly onChange = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    this.addFiles(Array.from(input.files ?? []), this.pendingGroup);
    // Lets the same file be picked again.
    input.value = '';
  };

  private readonly onDragOver = (event: DragEvent): void => {
    // Without preventDefault the browser opens the dropped file.
    event.preventDefault();
    this.dragging = !this.disabled;
  };

  private readonly onDragLeave = (): void => {
    this.dragging = false;
  };

  private readonly onDrop = (event: DragEvent): void => {
    event.preventDefault();
    this.dragging = false;
    this.addFiles(Array.from(event.dataTransfer?.files ?? []));
  };

  private renderItem(item: WarFileUploaderItem) {
    const t = (key: string) => this.t(key, { name: item.name });
    const status = {
      checking: 'fileChecking',
      paused: 'filePaused',
      pending: 'filePending',
      uploading: 'fileUploading',
      done: 'fileDone',
      error: 'fileError',
    }[item.status];
    return html`<li part="item" tabindex="-1" data-status=${item.status}>
      ${
        this.selectable
          ? html`<input
              type="checkbox"
              data-action="select"
              aria-label=${t('fileSelect')}
              .checked=${item.selected === true}
              @change=${(e: Event) => {
                this.updateItem(item.id, {
                  selected: (e.target as HTMLInputElement).checked,
                });
              }}
            />`
          : nothing
      }
      ${
        this.itemTemplate
          ? this.itemTemplate(item)
          : html`<span part="name" title=${item.name}
              ><bdi>${this.displayName(item)}</bdi></span
            >`
      }
      ${
        item.size === undefined
          ? nothing
          : html`<span part="size"
              >${formatBytes(item.size, { locale: this.locale, units: this.sizeUnits, numberingSystem: this.numberingSystem })}</span
            >`
      }
      ${
        this.showDates && item.file
          ? html`<span part="date"
              >${formatDate(item.file.lastModified, { locale: this.locale, timeZone: this.timeZone, style: this.dateFormat })}</span
            >`
          : nothing
      }
      ${this.metadataFields.map(
        (field) =>
          html`<input
            data-field=${field.name}
            aria-label=${`${field.label}: ${item.name}`}
            .value=${item.meta?.[field.name] ?? ''}
            @input=${(e: Event) => {
              this.updateItem(item.id, {
                meta: {
                  ...item.meta,
                  [field.name]: (e.target as HTMLInputElement).value,
                },
              });
            }}
          />`,
      )}
      ${
        this.sortable
          ? html`<button
                type="button"
                data-action="up"
                aria-label=${t('fileMoveUp')}
                @click=${() => {
                  this.moveUp(item.id);
                }}
              >
                ↑</button
              ><button
                type="button"
                data-action="down"
                aria-label=${t('fileMoveDown')}
                @click=${() => {
                  this.moveDown(item.id);
                }}
              >
                ↓
              </button>`
          : nothing
      }
      <span role="status">${t(status)}</span>
      ${
        item.status === 'uploading'
          ? html`<progress
              max="100"
              aria-label=${t('fileProgress')}
              value=${ifDefined(item.progress)}
            ></progress>`
          : nothing
      }
      ${item.error ? html`<span part="error">${item.error}</span>` : nothing}
      ${
        item.status === 'uploading' && this.uploads
          ? html`<button
              type="button"
              data-action="pause"
              @click=${() => {
                this.pause(item.id);
              }}
            >
              ⏸
            </button>`
          : nothing
      }
      ${
        item.status === 'paused'
          ? html`<button
              type="button"
              data-action="resume"
              @click=${() => {
                this.resume(item.id);
              }}
            >
              ▶
            </button>`
          : nothing
      }
      ${
        item.status === 'uploading' && this.uploads
          ? html`<button
              type="button"
              data-action="cancel"
              @click=${() => {
                this.cancel(item.id);
              }}
            >
              ■
            </button>`
          : nothing
      }
      ${
        item.status === 'error'
          ? html`<button
              type="button"
              data-action="retry"
              aria-label=${t('fileRetry')}
              ?disabled=${this.disabled}
              @click=${() => {
                this.retry(item.id);
              }}
            >
              ↻
            </button>`
          : nothing
      }
      <button
        type="button"
        data-action="remove"
        aria-label=${t('fileRemove')}
        ?disabled=${this.disabled}
        @click=${() => {
          this.removeItem(item.id);
        }}
      >
        ×
      </button>
    </li>`;
  }

  private renderQuota() {
    const q = quotaState(
      this.quota,
      this.usedBytes + this.items.reduce((n, i) => n + (i.size ?? 0), 0),
    );
    const text = `${formatBytes(q.used, { locale: this.locale })} / ${formatBytes(q.limit, { locale: this.locale })}`;
    return html`<div
      part="quota"
      data-quota=${q.exceeded ? 'exceeded' : q.warning ? 'warning' : 'ok'}
    >
      <progress max="100" value=${q.percent} aria-label=${text}></progress>
      <span>${text}</span>
    </div>`;
  }

  private renderSummary() {
    const sum = this.summaryData;
    return html`<div part="summary" data-summary>
      <progress
        max="100"
        value=${sum.progress}
        aria-label=${this.t('fileTotal', { done: String(sum.done), total: String(sum.total) })}
      ></progress>
      <span role="status"
        >${this.t('fileTotal', { done: String(sum.done), total: String(sum.total) })}</span
      >
    </div>`;
  }

  private renderLists() {
    const visible = this.items.filter((i) => !i.hidden);
    const list = (items: WarFileUploaderItem[]) =>
      html`<ul aria-label=${this.t('fileList')} @keydown=${this.onListKey}>
        ${repeat(
          items,
          (item) => item.id,
          (item) => this.renderItem(item),
        )}
      </ul>`;
    if (this.groups.length === 0) return list(visible);
    return html`${this.groups.map(
      (g) =>
        html`<section data-group=${g.id}>
          <h3>${g.label}${g.required ? ' *' : ''}</h3>
          <button
            type="button"
            data-action="browse-group"
            ?disabled=${this.disabled}
            @click=${() => {
              this.browse(g.id);
            }}
          >
            ${this.t('fileBrowse')}
          </button>
          ${list(visible.filter((i) => i.group === g.id))}
        </section>`,
    )}`;
  }

  override render() {
    const labelId = `${this.uid}-label`;
    const textId = `${this.uid}-text`;
    const hintId = `${this.uid}-hint`;
    const browse = this.t('fileBrowse');
    return html`${
        this.label ? html`<div id=${labelId}>${this.label}</div>` : nothing
      }
      <button
        type="button"
        class="dropzone"
        part="dropzone"
        aria-labelledby=${this.label ? `${labelId} ${textId}` : textId}
        aria-describedby=${ifDefined(this.hint ? hintId : undefined)}
        aria-invalid=${this.rejected.length > 0 ? 'true' : 'false'}
        aria-errormessage=${ifDefined(this.rejected.length > 0 ? `${this.uid}-errors` : undefined)}
        ?data-dragging=${this.dragging}
        ?disabled=${this.disabled}
        @click=${() => {
          this.browse();
        }}
        @dragover=${this.onDragOver}
        @dragleave=${this.onDragLeave}
        @drop=${this.onDrop}
      >
        <strong id=${textId}>${browse}</strong>
        <span>${this.t('fileDrop')}</span>
      </button>
      <input
        type="file"
        hidden
        accept=${ifDefined(this.accept || undefined)}
        ?multiple=${this.multiple}
        ?webkitdirectory=${this.directory}
        capture=${ifDefined(this.capture || undefined)}
        ?disabled=${this.disabled}
        @change=${this.onChange}
      />
      ${this.quota > 0 ? this.renderQuota() : nothing}
      ${
        this.requireConsent
          ? html`<label part="consent"
              ><input
                type="checkbox"
                data-action="consent"
                .checked=${this.consent}
                @change=${(e: Event) => {
                  this.consent = (e.target as HTMLInputElement).checked;
                }}
              />
              ${this.t('fileConsent')}</label
            >`
          : nothing
      }
      ${this.showTypes && this.accept ? html`<div part="types">${typeLabels(this.accept, this.typeNames)}</div>` : nothing}
      ${this.announce ? html`<div class="sr" role="status" aria-live="polite">${this.announcement}</div>` : nothing}
      ${this.hint ? html`<div part="hint" id=${hintId}>${this.hint}</div>` : nothing}
      ${this.pageDragging ? html`<div class="overlay" part="overlay">${this.t('fileDrop')}</div>` : nothing}
      <div role="alert" id=${`${this.uid}-errors`}>
        ${this.rejected.map(
          (entry) =>
            html`<div part="error" tabindex="-1">${entry.message}</div>`,
        )}
      </div>
      ${
        this.items.length > 0
          ? html`${this.summary ? this.renderSummary() : nothing}
              ${this.renderLists()}
              <button
                type="button"
                data-action="clear"
                ?disabled=${this.disabled}
                @click=${() => {
                  this.clear();
                }}
              >
                ${this.t('fileClear')}
              </button>`
          : nothing
      }`;
  }
}

defineWarElement('file-uploader', WarFileUploader);
