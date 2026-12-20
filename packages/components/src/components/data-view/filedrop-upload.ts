import { forgetCreated } from './editcreate.js';
import { hitTest, mark } from './reorder.js';
import { type TemplateResult, nothing, html } from 'lit';
import { registerDataViewFeatures } from './features.js';
import { type FileHost, type Key, uploadsOf, type Upload, fire, type Item, installed, rowsOf, addFiles, rejections, uploads } from './filedrop-add.js';

export function startUpload(host: FileHost, key: Key, file: File): void {
  const handler = host.editing?.fileDrop?.uploadHandler;
  if (!handler) return;
  const map = uploadsOf(host);
  const entry: Upload = { file, progress: 0, state: 'uploading' };
  map.set(key, entry);
  host.requestUpdate();
  void handler(file, (percent) => {
    entry.progress = Math.max(0, Math.min(100, percent));
    fire(host, 'upload-progress', { key, progress: entry.progress });
    host.requestUpdate();
  }).then(
    (result) => {
      map.delete(key);
      if (result)
        void (host as unknown as { updateItems(i: Item): unknown }).updateItems(
          { ...result, [host.keyField]: key },
        );
      fire(host, 'upload-complete', { key });
      host.requestUpdate();
    },
    (cause: unknown) => {
      entry.state = 'error';
      entry.message = cause instanceof Error ? cause.message : 'Upload failed';
      host.announcement = `Upload failed: ${entry.message}`;
      host.requestUpdate();
    },
  );
}


function retryUpload(host: FileHost, key: Key): void {
  const entry = uploadsOf(host).get(key);
  if (entry) startUpload(host, key, entry.file);
}


function removeUpload(host: FileHost, key: Key): void {
  uploadsOf(host).delete(key);
  forgetCreated(host, [key]);
  void host.removeItems([key]);
}


function folderSet(event: DragEvent, files: File[]): Set<File> {
  const folders = new Set<File>();
  const items = event.dataTransfer?.items;
  if (items)
    [...items].forEach((entry, i) => {
      const dir = (
        entry as DataTransferItem & {
          webkitGetAsEntry?: () => { isDirectory: boolean } | null;
        }
      ).webkitGetAsEntry?.()?.isDirectory;
      if (dir && files[i]) folders.add(files[i]);
    });
  return folders;
}


function install(host: FileHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  const isFiles = (event: DragEvent): boolean =>
    !!event.dataTransfer && [...event.dataTransfer.types].includes('Files');
  const target = (event: DragEvent) =>
    hitTest(host, event.clientX, event.clientY);
  const clear = (): void => {
    host.removeAttribute('data-file-drag');
    mark(host);
  };
  const over = (event: DragEvent): void => {
    if (!host.editing?.fileDrop || !isFiles(event)) return;
    event.preventDefault();
    host.setAttribute('data-file-drag', '');
    if (host.editing.fileDrop.position === 'append') return;
    const hit = target(event);
    mark(host, hit ? { ...hit, allowed: true } : undefined);
  };
  host.addEventListener('dragenter', over);
  host.addEventListener('dragover', over);
  host.addEventListener('dragleave', (event) => {
    if (!host.contains(event.relatedTarget as Node | null)) clear();
  });
  host.addEventListener('drop', (event) => {
    const options = host.editing?.fileDrop;
    if (!options || !isFiles(event)) return;
    event.preventDefault();
    const hit = options.position === 'append' ? undefined : target(event);
    clear();
    const files = [...(event.dataTransfer?.files ?? [])];
    const rows = rowsOf(host);
    let at: number | undefined;
    if (hit) {
      const i = rows.findIndex((row) => row[host.keyField] === hit.key);
      at = i < 0 ? undefined : hit.position === 'before' ? i : i + 1;
    }
    addFiles(host, files, at, folderSet(event, files));
  });
}


export function renderFileDrop(
  host: FileHost,
): TemplateResult | typeof nothing {
  const options = host.editing?.fileDrop;
  if (!options) return nothing;
  install(host);
  const rejected = rejections.get(host) ?? [];
  const accept = options.acceptFileTypes?.join(',');
  return html`<div part="file-drop">
    <button
      type="button"
      part="file-browse"
      @click=${(event: Event) =>
        (
          (event.target as HTMLElement).nextElementSibling as HTMLInputElement
        ).click()}
    >
      Browse files
    </button>
    <input
      type="file"
      multiple
      hidden
      accept=${accept ?? ''}
      @change=${(event: Event) => {
        const input = event.target as HTMLInputElement;
        addFiles(host, [...(input.files ?? [])]);
        input.value = '';
      }}
    />
    ${
      rejected.length
        ? html`<ul part="file-rejections" role="status">
            ${rejected.map(
              (entry) => html`<li>${entry.file.name}: ${entry.reason}</li>`,
            )}
          </ul>`
        : nothing
    }
  </div>`;
}


export function renderUploadMark(
  host: FileHost,
  key: Key,
): TemplateResult | typeof nothing {
  const entry = uploads.get(host)?.get(key);
  if (!entry) return nothing;
  if (entry.state === 'uploading')
    return html`<progress
      part="upload-progress"
      role="progressbar"
      max="100"
      value=${entry.progress}
      aria-valuenow=${entry.progress}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-label="Uploading"
    ></progress>`;
  return html`<span part="upload-error" role="alert"
    >${entry.message}
    <button
      type="button"
      part="upload-retry"
      @click=${() => retryUpload(host, key)}
    >
      Retry
    </button>
    <button
      type="button"
      part="upload-remove"
      @click=${() => removeUpload(host, key)}
    >
      Remove
    </button></span
  >`;
}


registerDataViewFeatures({
  renderFileDrop: renderFileDrop,
  renderUploadMark: renderUploadMark,
});
