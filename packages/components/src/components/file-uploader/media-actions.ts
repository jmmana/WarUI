/** Preview, image editing and capture; loads with the dialogs they show. */
import type { WarFileUploaderImageOps } from './processing.js';
import type { WarFileUploaderCaptureKind } from './capture.js';
import { getMediaKind as mediaKind } from './media-kind.js';
import { stopStream } from './file-uploader-constants.js';
import type { FileUploaderHost } from './file-uploader-host.js';

/** Opens the preview of a row and reads the start of a text file. */
export async function openPreview(host: FileUploaderHost, id: string): Promise<void> {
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

/** Moves the preview to the next or previous readable row. */
export function handleDialogStep(host: FileUploaderHost, delta: number): void {
  const rows = host.items.filter((i) => !i.hidden && (i.file ?? i.url));
  const dialog = host.dialog;
  if (dialog?.type !== 'view' || rows.length === 0) return;
  const at = rows.findIndex((i) => i.id === dialog.id);
  const next = rows[(at + delta + rows.length) % rows.length];
  if (next) void host.preview(next.id);
}

/** Renders the edited picture and replaces the file of the row. */
export async function applyImageOps(host: FileUploaderHost, id: string, file: File, ops: WarFileUploaderImageOps): Promise<void> {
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

/** Asks for the camera, microphone or screen and shows the capture dialog. */
export async function openCapture(host: FileUploaderHost, kind: WarFileUploaderCaptureKind): Promise<void> {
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

/** Takes, records, retakes or uses a capture. */
export async function handleCaptureAction(host: FileUploaderHost, action: 'shot' | 'record' | 'stop' | 'retake' | 'use',): Promise<void> {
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
