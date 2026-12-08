import { css, html, nothing, type CSSResultGroup } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

/** One row of the file list. The application owns the upload and updates it. */
export interface WarFileUploaderItem {
  id: string;
  name: string;
  size?: number;
  file?: File;
  status: 'pending' | 'uploading' | 'done' | 'error';
  /** Percent from 0 to 100; omit while uploading for an indeterminate bar. */
  progress?: number;
  error?: string;
}

/** A file that was not added, with the reason. */
export interface WarFileUploaderReject {
  file: File;
  reason: 'type' | 'count';
  message: string;
}

let nextId = 0;

function accepts(file: File, accept: string): boolean {
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) =>
    rule.startsWith('.')
      ? name.endsWith(rule)
      : rule.endsWith('/*')
        ? type.startsWith(rule.slice(0, -1))
        : type === rule,
  );
}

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
    rejected: { state: true },
    dragging: { state: true },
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
  declare private rejected: WarFileUploaderReject[];
  declare private dragging: boolean;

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
    this.rejected = [];
    this.dragging = false;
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
    const rejected: WarFileUploaderReject[] = [];
    const added: File[] = [];
    for (const file of files) {
      const reason = !accepts(file, this.accept)
        ? 'type'
        : !this.multiple && added.length > 0
          ? 'count'
          : undefined;
      if (reason === undefined) added.push(file);
      else
        rejected.push({
          file,
          reason,
          message: this.i18n.message(
            reason === 'type' ? 'fileBadType' : 'fileOnlyOne',
            { name: file.name },
          ),
        });
    }
    this.rejected = rejected;
    if (rejected.length > 0) this.emit('files-reject', { rejected });
    if (added.length === 0) return;
    const items: WarFileUploaderItem[] = added.map((file) => ({
      id: `${this.uid}-${++nextId}`,
      name: file.name,
      size: file.size,
      file,
      status: 'pending',
    }));
    this.items = this.multiple ? [...this.items, ...items] : items;
    this.emit('files-add', { files: added, items });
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
        ?disabled=${this.disabled}
        @change=${this.onChange}
      />
      ${this.hint ? html`<div part="hint" id=${hintId}>${this.hint}</div>` : nothing}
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
