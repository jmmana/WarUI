import type { WarFileUploaderDialog } from './dialogs.js';
import { EDIT_DEFAULTS } from './media-kind.js';
import { stopStream } from './file-uploader-constants.js';
import type { FileUploaderHost } from './file-uploader-host.js';

/** Executes urlFor for WarFileUploader. */
export function urlFor(host: FileUploaderHost, file: Blob): string {
  if (!host.isConnected) return '';
  let url = host.objectUrls.get(file);
  if (!url) {
    url = URL.createObjectURL(file);
    host.objectUrls.set(file, url);
  }
  return url;
}

/** Executes pruneUrls for WarFileUploader. */
export function pruneUrls(host: FileUploaderHost): void {
  const used = new Set<Blob>(
    host.items.flatMap((i) => (i.file ? [i.file] : [])),
  );
  for (const [blob, url] of host.objectUrls)
    if (!used.has(blob)) {
      URL.revokeObjectURL(url);
      host.objectUrls.delete(blob);
    }
}

/** Executes release for WarFileUploader. */
export function release(host: FileUploaderHost): void {
  host.closeDialog();
  for (const [id, run] of host.runs) {
    run.stop = 'pause';
    run.ctrl.abort();
    host.runs.delete(id);
    host.updateItem(id, { status: 'paused' });
  }
  for (const timer of host.undoTimers.values()) clearTimeout(timer);
  host.undoTimers.clear();
  for (const url of host.objectUrls.values()) URL.revokeObjectURL(url);
  host.objectUrls.clear();
}

/** Executes open for WarFileUploader. */
export async function open(host: FileUploaderHost, next: WarFileUploaderDialog): Promise<void> {
  if (!host.dialog)
    host.returnFocus =
      (host.shadowRoot?.activeElement as HTMLElement | null) ?? null;
  host.dialog = next;
  await host.updateComplete;
  const el = host.shadowRoot?.querySelector('dialog');
  if (!el || el.open) return;
  if (typeof el.showModal === 'function') el.showModal();
  else el.setAttribute('open', '');
  el.querySelector<HTMLElement>('[data-action="close"]')?.focus();
}

/** Executes closeDialog for WarFileUploader. */
export function closeDialog(host: FileUploaderHost): void {
  const dialog = host.dialog;
  if (!dialog) return;
  host.captureTicket += 1;
  if (dialog.type === 'capture') {
    host.recorder?.stop();
    host.recorder = undefined;
    stopStream(dialog.stream);
    if (dialog.url) URL.revokeObjectURL(dialog.url);
  }
  host.dialog = undefined;
  const back = host.returnFocus;
  void host.updateComplete.then(() => {
    if (back?.isConnected) back.focus();
    else host.focus();
  });
}

/** Executes edit for WarFileUploader. */
export function edit(host: FileUploaderHost, id: string): void {
  const file = host.items.find((i) => i.id === id)?.file;
  if (!file?.type.startsWith('image/') || !host.readable(file)) return;
  void host.open({
    type: 'edit',
    id,
    ops: { ...EDIT_DEFAULTS },
    busy: false,
  });
}
