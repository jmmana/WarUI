import type { WarFileUploaderImageOps } from './processing.js';
import type { WarFileUploaderCaptureKind } from './capture.js';
import { EDIT_DEFAULTS, mediaKind, type WarFileUploaderDialog } from './dialogs.js';
import { stopStream } from './file-uploader-constants.js';
import type { FileUploaderHost } from './file-uploader-host.js';
import type { WarFileUploader } from './war-file-uploader.js';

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

/** Executes preview for WarFileUploader. */
export async function preview(host: FileUploaderHost, id: string): Promise<void> {
  const item = host.items.find((i) => i.id === id);
  if (!item) return;
  await host.open({ type: 'view', id, zoom: false });
  const file = item.file;
  if (file && mediaKind(file.type, file.name) === 'text') {
    const text = await file.slice(0, 20_000).text();
    if (host.dialog?.type === 'view' && host.dialog.id === id)
      host.dialog = { ...host.dialog, text };
  }
}

/** Executes step for WarFileUploader. */
export function step(host: FileUploaderHost, delta: number): void {
  const rows = host.items.filter((i) => !i.hidden && (i.file ?? i.url));
  const dialog = host.dialog;
  if (dialog?.type !== 'view' || rows.length === 0) return;
  const at = rows.findIndex((i) => i.id === dialog.id);
  const next = rows[(at + delta + rows.length) % rows.length];
  if (next) void host.preview(next.id);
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

/** Executes applyImageOps for WarFileUploader. */
export async function applyImageOps(host: FileUploaderHost, id: string, ops: WarFileUploaderImageOps): Promise<void> {
  const file = host.items.find((i) => i.id === id)?.file;
  if (!file) return;
  try {
    const blob = await (
      host.imageRenderer ?? (await import('./processing.js')).renderImage
    )(file, ops);
    if (host.items.find((i) => i.id === id)?.file !== file) return;
    const next = new File([blob], file.name, {
      type: blob.type || file.type,
    });
    host.replace(id, next);
    host.announcement = host.t('fileApplied', { name: file.name });
    host.pump();
  } catch (error) {
    host.report('edit', error);
  }
}

/** Executes openCapture for WarFileUploader. */
export async function openCapture(host: FileUploaderHost, kind: WarFileUploaderCaptureKind): Promise<void> {
  if (host.disabled) return;
  if (host.dialog) host.closeDialog();
  const ticket = ++host.captureTicket;
  await host.open({ type: 'capture', kind, phase: 'asking' });
  try {
    const stream = await (
      await import('./capture.js')
    ).openStream(
      kind,
      host.mediaDevices ?? globalThis.navigator?.mediaDevices,
    );
    if (ticket !== host.captureTicket) return stopStream(stream);
    await host.open({ type: 'capture', kind, phase: 'live', stream });
  } catch (error) {
    if (ticket !== host.captureTicket) return;
    host.report('capture', error);
    // Phones without getUserMedia still have the camera picker.
    await host.open({ type: 'capture', kind, phase: 'denied' });
  }
}

/** Executes captureAction for WarFileUploader. */
export async function captureAction(host: FileUploaderHost, action: 'shot' | 'record' | 'stop' | 'retake' | 'use',): Promise<void> {
  const state = host.dialog;
  if (state?.type !== 'capture') return;
  const { kind, stream } = state;
  const review = (file: File): void => {
    if (host.dialog?.type !== 'capture') return;
    stopStream(stream);
    host.dialog = {
      type: 'capture',
      kind,
      phase: 'review',
      file,
      url: URL.createObjectURL(file),
    };
  };
  try {
    if (action === 'shot') {
      const video = host.shadowRoot?.querySelector('video');
      if (video && (kind === 'photo' || kind === 'screenshot'))
        review(
          await (
            await import('./capture.js')
          ).grabFrame(video, kind, host.now()),
        );
    } else if (action === 'record' && stream) {
      const session = (await import('./capture.js')).record(
        stream,
        kind,
        host.maxRecordingTime,
        host.now(),
      );
      host.recorder = session;
      host.dialog = { ...state, phase: 'recording' };
      const ticket = host.captureTicket;
      void session.file.then((file) => {
        if (ticket === host.captureTicket) review(file);
      });
    } else if (action === 'stop') host.recorder?.stop();
    else if (action === 'retake') await host.openCapture(kind);
    else if (action === 'use' && state.file) {
      const file = state.file;
      host.closeDialog();
      host.addFiles([file]);
    }
  } catch (error) {
    host.report('capture', error);
  }
}
