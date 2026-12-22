import { pseudo, truncateMiddle } from './format.js';
import { restore, serialize } from './queue.js';
import { quotaState } from './server.js';
import type { WarFileUploaderItem, WarFileUploaderDiagnostics } from './file-uploader-types.js';
import { STATUS_KEYS, TOKENS } from './file-uploader-constants.js';
import type { FileUploaderHost } from './file-uploader-host.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Executes t for WarFileUploader. */
export function t(host: FileUploaderHost, key: string, params: Record<string, string> = {}): string {
  const own = host.messages[key];
  const text =
    own === undefined
      ? host.i18n.message(key, params)
      : own.replace(/\{(\w+)\}/g, (m, k: string) => params[k] ?? m);
  return host.pseudoLocale ? pseudo(text) : text;
}

/** Executes setMessages for WarFileUploader. */
export function setMessages(host: FileUploaderHost, messages: Record<string, string>): void {
  host.messages = { ...host.messages, ...messages };
}

/** Executes exportTokens for WarFileUploader. */
export function exportTokens(host: FileUploaderHost): Record<string, string> {
  const style = getComputedStyle(host);
  return Object.fromEntries(
    TOKENS.map((t) => [t, style.getPropertyValue(t).trim()]),
  );
}

/** Executes displayName for WarFileUploader. */
export function displayName(host: FileUploaderHost, item: WarFileUploaderItem): string {
  let name = item.path ?? item.name;
  if (host.normalizeName) name = name.normalize('NFC');
  if (host.maxNameLength > 0 || host.truncate === 'middle')
    name = truncateMiddle(name, host.maxNameLength || 24);
  return name;
}

/** Executes report for WarFileUploader. */
export function report(host: FileUploaderHost, source: string, error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  host.errors.push({ source, message });
  if (host.errors.length > 20) host.errors.shift();
  host.emit('error', { source, message });
  return message;
}

/** Executes getDiagnostics for WarFileUploader. */
export function getDiagnostics(host: FileUploaderHost): WarFileUploaderDiagnostics {
  const byStatus: Record<string, number> = {};
  for (const i of host.items)
    byStatus[i.status] = (byStatus[i.status] ?? 0) + 1;
  const g = globalThis as Record<string, unknown>;
  return {
    rows: host.items.length,
    byStatus,
    activeUploads: host.runs.size,
    objectUrls: host.objectUrls.size,
    errors: [...host.errors],
    support: {
      worker: typeof g.Worker === 'function',
      offscreenCanvas: typeof g.OffscreenCanvas === 'function',
      compression: typeof g.CompressionStream === 'function',
      mediaRecorder: typeof g.MediaRecorder === 'function',
      formAssociated: host.internals !== undefined,
    },
  };
}

/** Resolves when no file is being checked, sent or verified. */
export async function handleWhenIdle(host: FileUploaderHost): Promise<void> {
  while (
    host.runs.size > 0 ||
    host.items.some(
      (i) => ['checking', 'uploading', 'verifying'].includes(i.status),
    )
  )
    await new Promise((r) => setTimeout(r, 10));
  await host.updateComplete;
}

/** Writes the form value and validity from the current files. */
function syncFormValue(host: FileUploaderHost): void {
  const data = new FormData();
  for (const id of host.value) data.append(host.name || 'files', id);
  const finished = JSON.stringify(host.value);
  if (finished !== host.reported) {
    host.reported = finished;
    host.emit('change', { value: host.value });
  }
  setInternalsFormValue(host.internals, host.name ? data : null);
  const busy =
    host.blockSubmit &&
    host.items.some(
      (i) =>
        i.status === 'uploading' ||
        i.status === 'verifying' ||
        i.status === 'pending' ||
        i.status === 'checking',
    );
  const flags: ValidityStateFlags = busy
    ? { customError: true }
    : host.required && host.value.length === 0
      ? { valueMissing: true }
      : {};
  host.problem = busy
    ? host.t('fileUploading')
    : flags.valueMissing
      ? host.t('fileBrowse')
      : '';
  setInternalsValidity(host.internals, flags, host.problem);
}

/** Attaches the live capture stream to the preview video. */
function syncCaptureStream(host: FileUploaderHost): void {
  const live =
    host.shadowRoot?.querySelector<HTMLVideoElement>('video[data-live]');
  const stream =
    host.dialog?.type === 'capture' ? host.dialog.stream : undefined;
  if (live && stream && live.srcObject !== stream)
    try {
      live.srcObject = stream;
    } catch (error) {
      host.report('capture', error);
    }
}

/** Executes updated for WarFileUploader. */
export function updated(host: FileUploaderHost, changed: Map<string, unknown>): void {
  if (changed.has('existingFiles') && host.existingFiles.length > 0) {
    const have = new Set(host.items.map((i) => i.id));
    host.items = [
      ...host.existingFiles
        .filter((e) => !have.has(e.id))
        .map((e) => ({ ...e, status: 'done' as const, existing: true })),
      ...host.items,
    ];
  }
  if (
    changed.has('items') ||
    changed.has('required') ||
    changed.has('blockSubmit')
  )
    syncFormValue(host);
  if (changed.has('items') && host.quota > 0) {
    const q = quotaState(
      host.quota,
      host.usedBytes + host.items.reduce((n, i) => n + (i.size ?? 0), 0),
    );
    if (q.warning) host.emit('quotawarning', q);
  }
  if (changed.has('consent') && changed.get('consent') !== undefined) {
    host.emit('consentchange', { consent: host.consent });
    host.pump();
  }
  if (changed.has('items')) host.pruneUrls();
  syncCaptureStream(host);
  if (host.persistQueue && changed.has('items'))
    localStorage.setItem(host.persistQueue, serialize(host.items));
  if (changed.has('sortBy') && host.sortBy) host.sort();
}

/** Executes firstUpdated for WarFileUploader. */
export function firstUpdated(host: FileUploaderHost): void {
  if (host.persistQueue && host.items.length === 0)
    host.items = restore(
      localStorage.getItem(host.persistQueue),
      host.t('fileLost'),
    );
  if (host.initialFiles.length > 0) host.addFiles(host.initialFiles);
  if (host.background)
    void host.restoreBackground().catch((error: unknown) => {
      host.report('background', error);
    });
}

/** Executes willUpdate for WarFileUploader. */
export function willUpdate(host: FileUploaderHost, changed: Map<string, unknown>): void {
  if (changed.has('items') && host.announce)
    host.announceChange(
      changed.get('items') as WarFileUploaderItem[] | undefined,
    );
  host.dataset.state = host.items.some((i) => i.status === 'uploading' || i.status === 'verifying')
    ? 'uploading'
    : host.items.some((i) => i.status === 'error')
      ? 'error'
      : host.dragging
        ? 'dragging'
        : host.items.length > 0
          ? 'has-files'
          : 'idle';
  if (changed.has('offline') && host.networkAware) {
    if (host.offline) {
      for (const [id, run] of host.runs) {
        run.stop = 'offline';
        run.ctrl.abort();
        host.updateItem(id, { status: 'pending' });
      }
    } else host.pump();
  }
}

/** Writes the message that screen readers hear when rows change status. */
export function handleAnnounceChange(host: FileUploaderHost, before: WarFileUploaderItem[] | undefined): void {
  const prev = new Map((before ?? []).map((i) => [i.id, i.status]));
  const lines: string[] = [];
  for (const item of host.items) {
    if (prev.get(item.id) === item.status) continue;
    if (host.announceLevel === 'errors' && item.status !== 'error') continue;
    lines.push(`${item.name}: ${item.statusText ?? host.t(STATUS_KEYS[item.status])}`);
  }
  // Bursts become one message instead of one per file.
  if (lines.length > 0)
    host.announcement =
      lines.length > 3
        ? `${String(lines.length)} ${host.t('fileList')}`
        : lines.join('. ');
}
