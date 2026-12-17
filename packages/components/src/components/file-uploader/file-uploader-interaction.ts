import type { FileUploaderHost } from './file-uploader-host.js';
import type { WarFileUploader } from './war-file-uploader.js';

/** Executes focus for WarFileUploader. */
export function focus(host: FileUploaderHost, options?: FocusOptions): void {
  host.shadowRoot?.querySelector<HTMLElement>('.dropzone')?.focus(options);
}

/** Executes focusFirstError for WarFileUploader. */
export function focusFirstError(host: FileUploaderHost): void {
  host.shadowRoot
    ?.querySelector<HTMLElement>('[role="alert"] [part="error"]')
    ?.focus();
}

/** Handles onListKey callback for WarFileUploader. */
export function onListKey(host: FileUploaderHost, event: KeyboardEvent): void {
  const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
  if (!keys.includes(event.key)) return;
  const rows = Array.from(
    host.shadowRoot?.querySelectorAll<HTMLElement>('li') ?? [],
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
}

/** Executes browse for WarFileUploader. */
export function browse(host: FileUploaderHost, group?: string): void {
  host.pendingGroup = group;
  if (!host.disabled)
    host.shadowRoot?.querySelector<HTMLInputElement>('input')?.click();
}

/** Handles onChange callback for WarFileUploader. */
export function onChange(host: FileUploaderHost, event: Event): void {
  const input = event.target as HTMLInputElement;
  host.addFiles(Array.from(input.files ?? []), host.pendingGroup);
  // Lets the same file be picked again.
  input.value = '';
}

/** Handles onDragOver callback for WarFileUploader. */
export function onDragOver(host: FileUploaderHost, event: DragEvent): void {
  // Without preventDefault the browser opens the dropped file.
  event.preventDefault();
  host.dragging = !host.disabled;
}

/** Handles onDragLeave callback for WarFileUploader. */
export function onDragLeave(host: FileUploaderHost): void {
  host.dragging = false;
}

/** Handles onDrop callback for WarFileUploader. */
export function onDrop(host: FileUploaderHost, event: DragEvent): void {
  event.preventDefault();
  host.dragging = false;
  host.addFiles(Array.from(event.dataTransfer?.files ?? []));
}

/** Handles onDialogKey callback for WarFileUploader. */
export function onDialogKey(host: FileUploaderHost, event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    host.closeDialog();
    return;
  }
  if (host.dialog?.type === 'view') {
    if (event.key === 'ArrowRight') host.step(1);
    if (event.key === 'ArrowLeft') host.step(-1);
  }
  if (event.key !== 'Tab') return;
  const stops = Array.from(
    (event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(
      'button:not(:disabled), input, video[controls], audio, iframe, pre',
    ),
  );
  const first = stops[0];
  const last = stops[stops.length - 1];
  const active = host.shadowRoot?.activeElement;
  if (event.shiftKey && active === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first?.focus();
  }
}
