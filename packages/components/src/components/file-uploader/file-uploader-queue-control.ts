import { BACKGROUND_PREFIX } from './file-uploader-constants.js';
import type { FileUploaderHost } from './file-uploader-host.js';
import type { WarFileUploader } from './war-file-uploader.js';

/** Executes restoreBackground for WarFileUploader. */
export async function restoreBackground(host: FileUploaderHost): Promise<void> {
  const registration = await host.backgroundRegistration();
  const manager = registration?.backgroundFetch;
  if (!manager) return;
  const { follow, takeStoredResults } = await import('./background.js');
  for (const done of await takeStoredResults()) {
    if (!done.id.startsWith(BACKGROUND_PREFIX)) continue;
    host.backgroundRow(done.id, done.result);
  }
  for (const key of await manager.getIds()) {
    const transfer = await manager.get(key);
    if (!transfer || !key.startsWith(BACKGROUND_PREFIX)) continue;
    const id = host.backgroundRow(key, '');
    void follow(transfer, (progress) => {
      host.updateItem(id, { progress });
    }).then((result) => {
      host.backgroundRow(key, result);
    });
  }
}

/** Executes backgroundRow for WarFileUploader. */
export function backgroundRow(host: FileUploaderHost, key: string, result: '' | 'success' | 'failure',): string {
  const [, id = '', ...rest] = key.split(':');
  const status =
    result === 'success' ? 'done' : result ? 'error' : 'uploading';
  if (host.items.some((i) => i.id === id)) host.updateItem(id, { status });
  else
    host.items = [...host.items, { id, name: rest.join(':') || id, status }];
  if (result) host.emit('background-result', { id, result });
  return id;
}

/** Computes uploads for WarFileUploader. */
export function uploads(host: FileUploaderHost): boolean {
  return (
    host.action !== '' ||
    host.signer !== undefined ||
    host.transport !== undefined
  );
}

/** Executes pump for WarFileUploader. */
export function pump(host: FileUploaderHost): void {
  if (!host.uploads || !host.autoUpload || host.disabled) return;
  host.startPending();
}

/** Executes startPending for WarFileUploader. */
export function startPending(host: FileUploaderHost): void {
  if (host.networkAware && host.offline) return;
  if (host.requireConsent && !host.consent) return;
  const running = host.items.filter((i) => i.status === 'uploading').length;
  const waiting = host.items
    .filter((i) => i.status === 'pending' && i.file && !host.runs.has(i.id))
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  for (const item of waiting.slice(
    0,
    Math.max(0, host.concurrency - running),
  )) {
    host.updateItem(item.id, { status: 'uploading' });
    void host.run(item.id);
  }
}

/** Executes start for WarFileUploader. */
export function start(host: FileUploaderHost, id?: string): void {
  if (id === undefined) return host.startPending();
  const item = host.items.find((i) => i.id === id);
  if (!item?.file || host.runs.has(id)) return;
  host.updateItem(id, { status: 'uploading' });
  void host.run(id);
}

/** Executes uploadAll for WarFileUploader. */
export function uploadAll(host: FileUploaderHost): void {
  for (const item of host.items)
    if (item.status === 'pending' && item.file && !host.runs.has(item.id))
      host.start(item.id);
}

/** Executes pause for WarFileUploader. */
export function pause(host: FileUploaderHost, id: string): void {
  const run = host.runs.get(id);
  if (!run) return;
  run.stop = 'pause';
  run.ctrl.abort();
}

/** Executes resume for WarFileUploader. */
export function resume(host: FileUploaderHost, id: string): void {
  const item = host.items.find((i) => i.id === id);
  if (item?.status !== 'paused') return;
  host.updateItem(id, { status: 'uploading' });
  void host.run(id);
}

/** Executes cancel for WarFileUploader. */
export function cancel(host: FileUploaderHost, id: string): void {
  const run = host.runs.get(id);
  if (!run) return;
  run.stop = 'cancel';
  run.ctrl.abort();
}
