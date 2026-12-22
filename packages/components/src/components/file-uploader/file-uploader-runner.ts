import { fingerprint } from './logic.js';
import { UploadError, checksum as digest, planChunks, applySendWithRetry, sleep, xhrTransport, type Transport, type UploadRequest } from './upload.js';
import { mapResponse, withToken, type MappedResult } from './server.js';
import type { WarFileUploaderItem } from './file-uploader-types.js';
import { BACKGROUND_PREFIX } from './file-uploader-constants.js';
import type { FileUploaderHost } from './file-uploader-host.js';

/** Executes resumeStorageKey for WarFileUploader. */
export function resumeStorageKey(host: FileUploaderHost, item: WarFileUploaderItem): string {
  return `war-uploader:${host.resumeKey}:${item.file ? fingerprint(item.file) : item.id}`;
}

// Built-in failure texts of the transports; any other message is shown as is.
const FAILURE_KEYS: Readonly<Record<string, string>> = {
  Cancelled: 'fileCancelled',
  'Upload failed': 'fileUploadFailed',
  'Network error': 'fileNetworkError',
  'Timed out': 'fileTimedOut',
  Failed: 'fileError',
};

interface RunState {
  ctrl: AbortController;
  offset: number;
  stop: 'pause' | 'cancel' | 'offline' | undefined;
}

type BackgroundManager = NonNullable<
  NonNullable<
    Awaited<ReturnType<FileUploaderHost['backgroundRegistration']>>
  >['backgroundFetch']
>;

interface UploadTarget {
  url: string;
  method?: string;
  headers?: Record<string, string>;
}

/** Builds the form fields of an upload, computing the checksum when enabled. */
async function createFields(host: FileUploaderHost, item: WarFileUploaderItem, file: File, id: string): Promise<Record<string, string>> {
  const fields: Record<string, string> = { ...host.fields };
  for (const [k, v] of Object.entries(item.meta ?? {})) fields[`meta.${k}`] = v;
  if (item.group) fields.group = item.group;
  if (host.checksum && host.readable(file)) {
    const sum = await digest(file, host.checksum);
    fields.checksum = sum;
    fields.checksumAlgorithm = host.checksum;
    host.updateItem(id, { checksum: sum });
  }
  return fields;
}

/** Resolves where the file goes: a signed target or the routed action. */
async function resolveTarget(host: FileUploaderHost, file: File): Promise<UploadTarget> {
  if (host.signer) return host.signer(file);
  return {
    url: host.route ? (host.targets[host.route(file)] ?? host.action) : host.action,
    method: host.method,
    headers: host.headers,
  };
}

/** Hands the upload to the browser's background fetch and follows it until it settles. */
async function applyBackgroundUpload(host: FileUploaderHost, manager: BackgroundManager, request: { id: string; file: File; fields: Record<string, string>; target: UploadTarget; ctrl: AbortController }): Promise<void> {
  const { id, file, fields, target, ctrl } = request;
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
}

interface ChunkRun {
  id: string;
  file: File;
  fields: Record<string, string>;
  target: UploadTarget;
  transport: Transport;
  state: RunState;
  key: string;
}

/** Sends one chunk, retrying as configured, and records the new offset. */
async function applyChunk(host: FileUploaderHost, run: ChunkRun, chunk: ReturnType<typeof planChunks>[number], count: number): Promise<unknown> {
  const { id, file, fields, target, transport, state, key } = run;
  const began = host.now();
  const result = await applySendWithRetry(
    transport,
    (signal, progress): UploadRequest => ({
      url: target.url,
      method: target.method ?? host.method,
      headers: { ...target.headers },
      fields,
      name: file.name,
      body: file.slice(chunk.offset, chunk.end),
      ...(count > 1
        ? { chunk: { index: chunk.index, count, offset: chunk.offset, total: file.size } }
        : {}),
      signal,
      onProgress: (loaded) => {
        progress(loaded);
        host.updateItem(id, {
          progress: Math.min(100, Math.round(((chunk.offset + loaded) / Math.max(1, file.size)) * 100)),
        });
      },
    }),
    {
      retries: host.retries,
      backoff: host.backoff,
      retryOn: host.retryOn,
      timeout: host.timeout,
      stallTimeout: host.stallTimeout,
      signal: state.ctrl.signal,
      onRetry: (attempt) => {
        host.updateItem(id, { attempts: attempt });
        host.emit('file-retrying', { id, attempt });
      },
    },
  );
  state.offset = chunk.end;
  host.offsets.set(id, state.offset);
  if (host.resumable) localStorage.setItem(key, String(state.offset));
  host.updateItem(id, { progress: Math.round((state.offset / Math.max(1, file.size)) * 100) });
  if (count > 1) host.emit('chunk-uploaded', { id, index: chunk.index, count });
  if (host.maxSpeed > 0)
    await sleep(
      Math.max(0, ((chunk.end - chunk.offset) / host.maxSpeed) * 1000 - (host.now() - began)),
      state.ctrl.signal,
    );
  return result.body;
}

/** Marks the upload as done after the last chunk and emits the result events. */
function applyUploadDone(host: FileUploaderHost, id: string, key: string, response: unknown): void {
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
  if (host.items.every((i) => i.status === 'done')) host.emit('complete', host.summaryData);
}

/** Applies the outcome of a failed or interrupted upload: pause, offline retry or error. */
function handleUploadFailure(host: FileUploaderHost, id: string, stop: RunState['stop'], error: unknown): void {
  if (stop === 'pause') host.updateItem(id, { status: 'paused' });
  else if (stop === 'offline') host.updateItem(id, { status: 'pending' });
  else {
    host.offsets.delete(id);
    const raw =
      stop === 'cancel' ? 'Cancelled' : error instanceof UploadError ? error.message : 'Upload failed';
    const key = FAILURE_KEYS[raw];
    const message = key ? host.t(key) : raw;
    host.updateItem(id, { status: 'error', error: message });
    host.emit('file-failed', { id, error: message });
  }
}

/** Uploads a file in one or more chunks and returns the last response, or undefined when finished in the background. */
async function applyUploadFile(host: FileUploaderHost, run: ChunkRun, manager: BackgroundManager | undefined): Promise<{ done: boolean; response?: unknown }> {
  const { id, file, fields, target, state } = run;
  if (manager) {
    await applyBackgroundUpload(host, manager, { id, file, fields, target, ctrl: state.ctrl });
    return { done: false };
  }
  const chunks = planChunks(file.size, host.chunked ? host.chunkSize : 0);
  let response: unknown;
  for (const chunk of chunks) {
    if (chunk.end <= state.offset && chunks.length > 1) continue;
    response = await applyChunk(host, run, chunk, chunks.length);
  }
  return { done: true, response };
}

/** Executes run for WarFileUploader. */
export async function handleUploadRun(host: FileUploaderHost, id: string): Promise<void> {
  const first = host.items.find((i) => i.id === id);
  const file = first?.file;
  if (!first || !file) return;
  const key = host.resumeStorageKey(first);
  let offset = host.offsets.get(id) ?? 0;
  if (offset === 0 && host.resumable) offset = Number(localStorage.getItem(key) ?? 0);
  const state: RunState = { ctrl: new AbortController(), offset, stop: undefined };
  host.runs.set(id, state);
  if (!host.emit('beforeupload', { id, file }, { cancelable: true })) {
    host.runs.delete(id);
    host.updateItem(id, { status: 'pending' });
    return;
  }
  const authed = host.getToken ? withToken(host.transport ?? xhrTransport, host.getToken) : (host.transport ?? xhrTransport);
  const build = host.buildRequest;
  const transport: Transport = build ? (r) => authed(build(r)) : authed;
  try {
    const fields = await createFields(host, first, file, id);
    const target = await resolveTarget(host, file);
    const manager = host.background ? (await host.backgroundRegistration())?.backgroundFetch : undefined;
    const outcome = await applyUploadFile(host, { id, file, fields, target, transport, state, key }, manager);
    if (!outcome.done || host.runs.get(id) !== state) return;
    applyUploadDone(host, id, key, outcome.response);
  } catch (error) {
    if (host.runs.get(id) !== state) return;
    handleUploadFailure(host, id, state.stop, error);
  } finally {
    if (host.runs.get(id) === state) host.runs.delete(id);
    host.pump();
  }
}
export { handleUploadRun as run };
