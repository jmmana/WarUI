import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { formatBytes, formatDate } from './format.js';
import { getMediaKind } from './media-kind.js';
import type { WarFileUploaderItem } from './file-uploader-types.js';
import type { FileUploaderHost } from './file-uploader-host.js';

/** Renders the selection checkbox. */
function renderSelect(host: FileUploaderHost, item: WarFileUploaderItem, t: (key: string) => string) {
  return host.selectable
        ? html`<input
type="checkbox"
data-action="select"
aria-label=${t('fileSelect')}
.checked=${item.selected === true}
@change=${(e: Event) => {
              host.updateItem(item.id, {
                selected: (e.target as HTMLInputElement).checked,
              });
            }}
/>`
        : nothing;
}

/** Renders the formatted file size. */
function renderSize(host: FileUploaderHost, item: WarFileUploaderItem) {
  return item.size === undefined
        ? nothing
        : html`<span part="size"
>${formatBytes(item.size, { locale: host.locale, units: host.sizeUnits, numberingSystem: host.numberingSystem })}</span
>`;
}

/** Renders the last modified date. */
function renderDate(host: FileUploaderHost, item: WarFileUploaderItem) {
  return host.showDates && item.file
        ? html`<span part="date"
>${formatDate(item.file.lastModified, { locale: host.locale, timeZone: host.timeZone, style: host.dateFormat })}</span
>`
        : nothing;
}

/** Renders the metadata inputs. */
function renderMetadata(host: FileUploaderHost, item: WarFileUploaderItem) {
  return host.metadataFields.map(
      (field) =>
        html`<input
data-field=${field.name}
aria-label=${`${field.label}: ${item.name}`}
.value=${item.meta?.[field.name] ?? ''}
@input=${(e: Event) => {
            host.updateItem(item.id, {
              meta: {
                ...item.meta,
                [field.name]: (e.target as HTMLInputElement).value,
              },
            });
          }}
/>`,
    );
}

/** Renders the move up and down buttons. */
function renderMove(host: FileUploaderHost, item: WarFileUploaderItem, t: (key: string) => string) {
  return host.sortable
        ? html`<button
type="button"
data-action="up"
aria-label=${t('fileMoveUp')}
@click=${() => {
                host.moveUp(item.id);
              }}
>
↑</button
><button
type="button"
data-action="down"
aria-label=${t('fileMoveDown')}
@click=${() => {
                host.moveDown(item.id);
              }}
>
↓
</button>`
        : nothing;
}

/** Renders the pause button. */
function renderPause(host: FileUploaderHost, item: WarFileUploaderItem, t: (key: string) => string) {
  return item.status === 'uploading' && host.uploads
        ? html`<button
type="button"
data-action="pause"
aria-label=${t('filePause')}
@click=${() => {
              host.pause(item.id);
            }}
>
⏸
</button>`
        : nothing;
}

/** Renders the resume button. */
function renderResume(host: FileUploaderHost, item: WarFileUploaderItem, t: (key: string) => string) {
  return item.status === 'paused'
        ? html`<button
type="button"
data-action="resume"
aria-label=${t('fileResume')}
@click=${() => {
              host.resume(item.id);
            }}
>
▶
</button>`
        : nothing;
}

/** Renders the cancel button. */
function renderCancel(host: FileUploaderHost, item: WarFileUploaderItem, t: (key: string) => string) {
  return item.status === 'uploading' && host.uploads
        ? html`<button
type="button"
data-action="cancel"
aria-label=${t('fileCancel')}
@click=${() => {
              host.cancel(item.id);
            }}
>
■
</button>`
        : nothing;
}

/** Renders the retry button. */
function renderRetry(host: FileUploaderHost, item: WarFileUploaderItem, t: (key: string) => string) {
  return item.status === 'error'
        ? html`<button
type="button"
data-action="retry"
aria-label=${t('fileRetry')}
?disabled=${host.disabled}
@click=${() => {
              host.retry(item.id);
            }}
>
↻
</button>`
        : nothing;
}

/** Renders the preview button. */
function renderPreview(host: FileUploaderHost, item: WarFileUploaderItem, t: (key: string) => string) {
  return host.previews && (item.file ?? item.url)
        ? html`<button
type="button"
data-action="preview"
aria-label=${t('filePreview')}
@click=${() => void host.preview(item.id)}
>
🔍
</button>`
        : nothing;
}

/** Renders the edit button. */
function renderEdit(host: FileUploaderHost, item: WarFileUploaderItem, t: (key: string) => string) {
  return host.editable && item.file?.type.startsWith('image/')
        ? html`<button
type="button"
data-action="edit"
aria-label=${t('fileEdit')}
?disabled=${host.disabled}
@click=${() => {
              host.edit(item.id);
            }}
>
✎
</button>`
        : nothing;
}

const STATUS_KEYS = {
  checking: 'fileChecking',
  paused: 'filePaused',
  pending: 'filePending',
  uploading: 'fileUploading',
  verifying: 'fileVerifying',
  done: 'fileDone',
  error: 'fileError',
};

/** Executes renderItem for WarFileUploader. */
export function renderItem(host: FileUploaderHost, item: WarFileUploaderItem) {
  const t = (key: string) => host.t(key, { name: item.name });
  const status = STATUS_KEYS[item.status];
  return html`<li
part="item"
tabindex="-1"
data-status=${item.status}
data-id=${item.id}
data-testid="war-file-row"
>
${renderSelect(host, item, t)}
${host.previews ? host.renderThumb(item) : nothing}
${host.renderName(item)}
<slot name="item-${item.name}"></slot>
${renderSize(host, item)}
${renderDate(host, item)}
${renderMetadata(host, item)}
${renderMove(host, item, t)}
<span role="status">${item.statusText ?? t(status)}</span>
${
      item.status === 'uploading' || item.status === 'verifying'
        ? html`<progress
max="100"
aria-label=${t('fileProgress')}
value=${ifDefined(item.status === 'uploading' ? item.progress : undefined)}
></progress>`
        : nothing
    }
${item.error ? html`<span part="error">${item.error}</span>` : nothing}
${renderPause(host, item, t)}
${renderResume(host, item, t)}
${renderCancel(host, item, t)}
${renderRetry(host, item, t)}
${renderPreview(host, item, t)}
${renderEdit(host, item, t)}
<button
type="button"
data-action="remove"
aria-label=${t('fileRemove')}
?disabled=${host.disabled}
@click=${() => {
        host.removeItem(item.id);
      }}
>
×
</button>
</li>`;
}

/** Executes renderName for WarFileUploader. */
export function renderName(host: FileUploaderHost, item: WarFileUploaderItem) {
  if (host.itemTemplate)
    try {
      return host.itemTemplate(item);
    } catch (error) {
      queueMicrotask(() => host.report('itemTemplate', error));
    }
  return html`<span part="name" title=${item.name}
><bdi>${host.displayName(item)}</bdi></span
>`;
}

/** Executes renderThumb for WarFileUploader. */
export function renderThumb(host: FileUploaderHost, item: WarFileUploaderItem) {
  const file = item.file;
  const kind = getMediaKind(file?.type ?? '', item.name);
  if (kind === 'image' && (item.url || (file && host.readable(file))))
    return html`<img
part="thumbnail"
src=${file ? host.urlFor(file) : item.url}
alt=""
loading="lazy"
decoding="async"
/>`;
  const ext = item.name.includes('.') ? item.name.split('.').pop() : '';
  return html`<span part="icon" data-kind=${kind} aria-hidden="true"
>${(ext || 'file').slice(0, 4).toUpperCase()}</span
>`;
}
