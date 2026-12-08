import { css, html, nothing, type CSSResultGroup } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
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

/** One row of the file list. The application owns the upload and updates it. */
export interface WarFileUploaderItem {
  id: string;
  name: string;
  size?: number;
  file?: File;
  status: 'checking' | 'pending' | 'uploading' | 'done' | 'error';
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
 * @csspart dropzone - The drop target and picker button.
 * @csspart item - One file row.
 * @csspart error - An error message.
 */
export class WarFileUploader extends WarElement {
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
    rejected: { state: true },
    dragging: { state: true },
    pageDragging: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      .dropzone {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--war-space-xs);
        inline-size: 100%;
        min-block-size: 6rem;
        justify-content: center;
        padding: var(--war-control-padding-inline);
        border: var(--war-border-width) dashed var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      .dropzone[data-dragging] {
        border-style: solid;
        border-color: var(--war-color-focus-ring);
      }
      .dropzone:disabled {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      ul {
        list-style: none;
        margin: var(--war-space-xs) 0;
        padding: 0;
      }
      li {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-xs);
        padding-block: var(--war-space-xs);
      }
      .overlay {
        position: fixed;
        inset: 0;
        z-index: 1;
        display: grid;
        place-items: center;
        background: var(--war-color-surface);
        opacity: 0.92;
        border: var(--war-border-width) dashed var(--war-color-focus-ring);
        pointer-events: none;
      }
      progress {
        flex: 1;
        accent-color: var(--war-color-focus-ring);
      }
      [part='error'] {
        color: var(--war-color-danger);
      }
    `,
  ];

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
  declare private rejected: WarFileUploaderReject[];
  declare private dragging: boolean;
  declare private pageDragging: boolean;

  private readonly i18n = new LocalizeController(this);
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

  protected override firstUpdated(): void {
    if (this.initialFiles.length > 0) this.addFiles(this.initialFiles);
  }

  override focus(options?: FocusOptions): void {
    this.shadowRoot?.querySelector<HTMLElement>('.dropzone')?.focus(options);
  }

  /** Opens the system file dialog. */
  browse(): void {
    if (!this.disabled)
      this.shadowRoot?.querySelector<HTMLInputElement>('input')?.click();
  }

  /** Validates and adds files, as the picker and the drop zone do. */
  addFiles(files: readonly File[]): void {
    if (this.disabled || files.length === 0) return;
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
        message: this.i18n.message(key, { name: file.name, ...params }),
      });
    };
    for (const original of files) {
      if (this.directory && matchesPattern(original.name, this.ignorePatterns))
        continue;
      let file = this.sanitizeNames
        ? renameFile(original, sanitizeName(original.name))
        : original;
      const limit = this.limitFor(file);
      if (!accepts(file, this.accept)) reject(file, 'type', 'fileBadType');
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
        } else this.updateItem(item.id, { status: 'pending' });
      });
    });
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
      message: this.i18n.message(key, { name: file.name, ...params }),
    });
    const steps: (() => Promise<
      Omit<WarFileUploaderReject, 'file'> | undefined
    >)[] = [];
    const confirm = this.confirm;
    if (this.warnSize > 0 && file.size > this.warnSize && confirm) {
      steps.push(async () =>
        (await confirm(
          this.i18n.message('fileWarn', { name: file.name }),
          file,
        ))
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

  /** Changes the status, progress or error of one row. */
  updateItem(id: string, patch: Partial<WarFileUploaderItem>): void {
    this.items = this.items.map((item) =>
      item.id === id ? { ...item, ...patch, id } : item,
    );
  }

  /** Removes one row. */
  removeItem(id: string): void {
    this.items = this.items.filter((item) => item.id !== id);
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
    this.addFiles(Array.from(input.files ?? []));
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
    const t = (key: string) => this.i18n.message(key, { name: item.name });
    const status = {
      checking: 'fileChecking',
      pending: 'filePending',
      uploading: 'fileUploading',
      done: 'fileDone',
      error: 'fileError',
    }[item.status];
    return html`<li part="item" data-status=${item.status}>
      <span>${item.name}</span>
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

  override render() {
    const labelId = `${this.uid}-label`;
    const textId = `${this.uid}-text`;
    const hintId = `${this.uid}-hint`;
    const browse = this.i18n.message('fileBrowse');
    return html`${
        this.label ? html`<div id=${labelId}>${this.label}</div>` : nothing
      }
      <button
        type="button"
        class="dropzone"
        part="dropzone"
        aria-labelledby=${this.label ? `${labelId} ${textId}` : textId}
        aria-describedby=${ifDefined(this.hint ? hintId : undefined)}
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
        <span>${this.i18n.message('fileDrop')}</span>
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
      ${this.hint ? html`<div part="hint" id=${hintId}>${this.hint}</div>` : nothing}
      ${this.pageDragging ? html`<div class="overlay" part="overlay">${this.i18n.message('fileDrop')}</div>` : nothing}
      <div role="alert">
        ${this.rejected.map(
          (entry) => html`<div part="error">${entry.message}</div>`,
        )}
      </div>
      ${
        this.items.length > 0
          ? html`<ul aria-label=${this.i18n.message('fileList')}>
                ${repeat(
                  this.items,
                  (item) => item.id,
                  (item) => this.renderItem(item),
                )}
              </ul>
              <button
                type="button"
                data-action="clear"
                ?disabled=${this.disabled}
                @click=${() => {
                  this.clear();
                }}
              >
                ${this.i18n.message('fileClear')}
              </button>`
          : nothing
      }`;
  }
}

defineWarElement('file-uploader', WarFileUploader);
