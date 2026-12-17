import { fingerprint } from './logic.js';
import { UploadError, checksum as digest, planChunks, sendWithRetry, sleep, xhrTransport, type Transport, type UploadRequest } from './upload.js';
import { mapResponse, withToken, type MappedResult } from './server.js';
import type { WarFileUploaderItem } from './file-uploader-types.js';
import { BACKGROUND_PREFIX } from './file-uploader-constants.js';
import type { FileUploaderHost } from './file-uploader-host.js';
import type { WarFileUploader } from './war-file-uploader.js';

/** Executes resumeStorageKey for WarFileUploader. */
export function resumeStorageKey(host: FileUploaderHost, item: WarFileUploaderItem): string {
  return `war-uploader:${host.resumeKey}:${item.file ? fingerprint(item.file) : item.id}`;
}

/** Executes run for WarFileUploader. */
export async function run(host: FileUploaderHost, id: string): Promise<void> {
  const find = () => host.items.find((i) => i.id === id);
  const first = find();
  const file = first?.file;
  if (!first || !file) return;
  const ctrl = new AbortController();
  const key = host.resumeStorageKey(first);
  let offset = host.offsets.get(id) ?? 0;
  if (offset === 0 && host.resumable)
    offset = Number(localStorage.getItem(key) ?? 0);
  const state = {
    ctrl,
    offset,
    stop: undefined as 'pause' | 'cancel' | 'offline' | undefined,
  };
  host.runs.set(id, state);
  if (!host.emit('beforeupload', { id, file }, { cancelable: true })) {
    host.runs.delete(id);
    host.updateItem(id, { status: 'pending' });
    return;
  }
  const base = host.transport ?? xhrTransport;
  const getToken = host.getToken;
  const build = host.buildRequest;
  const authed = getToken ? withToken(base, getToken) : base;
  const transport: Transport = build ? (r) => authed(build(r)) : authed;
  try {
    const fields: Record<string, string> = { ...host.fields };
    for (const [k, v] of Object.entries(first.meta ?? {}))
      fields[`meta.${k}`] = v;
    if (first.group) fields.group = first.group;
    if (host.checksum && host.readable(file)) {
      const sum = await digest(file, host.checksum);
      fields.checksum = sum;
      fields.checksumAlgorithm = host.checksum;
      host.updateItem(id, { checksum: sum });
    }
    const target = host.signer
      ? await host.signer(file)
      : {
          url: host.route
            ? (host.targets[host.route(file)] ?? host.action)
            : host.action,
          method: host.method,
          headers: host.headers,
        };
    const manager = host.background
      ? (await host.backgroundRegistration())?.backgroundFetch
      : undefined;
    if (manager) {
      const form = new FormData();
      for (const [k, v] of Object.entries(fields)) form.append(k, v);
      form.append('file', file, file.name);
      const transfer = await manager.fetch(
        `${BACKGROUND_PREFIX}${id}:${file.name}`,
        [
          new Request(new URL(target.url, host.ownerDocument.baseURI).href, {
            method: target.method ?? host.method,
            headers: target.headers ?? {},
            body: form,
          }),
        ],
        { title: file.name, uploadTotal: file.size },
      );
      ctrl.signal.addEventListener('abort', () => void transfer.abort());
      host.emit('background-start', { id });
      const outcome = await (
        await import('./background.js')
      ).follow(transfer, (progress) => {
        host.updateItem(id, { progress });
      });
      if (outcome === 'failure') throw new UploadError('Upload failed', 0);
      host.updateItem(id, { status: 'done', progress: 100 });
      host.emit('file-uploaded', { id, response: undefined });
      return;
    }
    const chunks = host.chunked
      ? planChunks(file.size, host.chunkSize)
      : planChunks(file.size, 0);
    let response: unknown;
    for (const chunk of chunks) {
      if (chunk.end <= offset && chunks.length > 1) continue;
      const began = host.now();
      const result = await sendWithRetry(
        transport,
        (signal, progress): UploadRequest => ({
          url: target.url,
          method: target.method ?? host.method,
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
            host.updateItem(id, {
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
          retries: host.retries,
          backoff: host.backoff,
          retryOn: host.retryOn,
          timeout: host.timeout,
          stallTimeout: host.stallTimeout,
          signal: ctrl.signal,
          onRetry: (attempt) => {
            host.updateItem(id, { attempts: attempt });
            host.emit('file-retrying', { id, attempt });
          },
        },
      );
      response = result.body;
      offset = chunk.end;
      host.offsets.set(id, offset);
      if (host.resumable) localStorage.setItem(key, String(offset));
      host.updateItem(id, {
        progress: Math.round((offset / Math.max(1, file.size)) * 100),
      });
      if (chunks.length > 1)
        host.emit('chunk-uploaded', {
          id,
          index: chunk.index,
          count: chunks.length,
        });
      if (host.maxSpeed > 0)
        await sleep(
          Math.max(
            0,
            ((chunk.end - chunk.offset) / host.maxSpeed) * 1000 -
              (host.now() - began),
          ),
          ctrl.signal,
        );
    }
    if (host.runs.get(id) !== state) return;
    host.offsets.delete(id);
    if (host.resumable) localStorage.removeItem(key);
    let result: MappedResult;
    try {
      result = mapResponse(response, host.responseMapper);
    } catch (error) {
      host.report('responseMapper', error);
      result = mapResponse(response, undefined);
    }
    host.updateItem(id, {
      status: 'done',
      progress: 100,
      response,
      result,
      ...(result.url ? { url: result.url } : {}),
    });
    host.emit('file-uploaded', { id, response });
    if (host.hideAfter > 0)
      setTimeout(() => {
        host.updateItem(id, { hidden: true });
      }, host.hideAfter);
    if (host.items.every((i) => i.status === 'done'))
      host.emit('complete', host.summaryData);
  } catch (error) {
    if (host.runs.get(id) !== state) return;
    const stop = state.stop;
    if (stop === 'pause') host.updateItem(id, { status: 'paused' });
    else if (stop === 'offline') host.updateItem(id, { status: 'pending' });
    else {
      host.offsets.delete(id);
      const message =
        stop === 'cancel'
          ? 'Cancelled'
          : error instanceof UploadError
            ? error.message
            : 'Upload failed';
      host.updateItem(id, { status: 'error', error: message });
      host.emit('file-failed', { id, error: message });
    }
  } finally {
    if (host.runs.get(id) === state) host.runs.delete(id);
    host.pump();
  }
}
