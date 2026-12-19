import { html, nothing } from 'lit';
import { parseList } from './query.js';
import type { WarSearchBoxDateRange } from './extras.js';
import { MAX_IMAGE_BYTES, browserRecognizer } from './search-box-constants.js';
import type { SearchBoxHost } from './search-box-host.js';
import type { WarSearchBox } from './war-search-box.js';

/** Executes toggleVoice for WarSearchBox. */
export function toggleVoice(host: SearchBoxHost): void {
  if (host.listening) {
    host.stopVoice();
    return;
  }
  const create = host.recognizer ?? browserRecognizer();
  if (!create) return;
  const recognition = create();
  host.recognition = recognition;
  recognition.lang = host.localize.locale;
  recognition.onresult = (event) => {
    const results = (event as { results?: [[{ transcript?: string }]] })
      .results;
    const text = results?.[0]?.[0]?.transcript?.trim();
    if (!text) return;
    host.setValue(text, true);
    host.runSearch('voice');
  };
  recognition.onerror = (event) => {
    const error = (event as { error?: string }).error ?? 'unknown';
    host.status = host.msg('searchBoxVoiceError', { error });
    host.emit('voice', { state: 'error', error });
  };
  recognition.onend = () => {
    host.listening = false;
    host.emit('voice', { state: 'ended' });
  };
  try {
    recognition.start();
  } catch (error) {
    recognition.onerror({ error: String(error) });
    return;
  }
  host.listening = true;
  host.status = host.msg('searchBoxListening');
  host.emit('voice', { state: 'listening' });
}

/** Executes stopVoice for WarSearchBox. */
export function stopVoice(host: SearchBoxHost): void {
  const recognition = host.recognition;
  host.recognition = undefined;
  if (!recognition) return;
  if (host.listening) recognition.stop();
  host.listening = false;
}

/** Executes releaseImage for WarSearchBox. */
export function releaseImage(host: SearchBoxHost): void {
  if (host.image) URL.revokeObjectURL(host.image.url);
  host.image = undefined;
}

/** Executes attachImage for WarSearchBox. */
export function attachImage(host: SearchBoxHost, file: File): boolean {
  if (!file.type.startsWith('image/') || file.size > MAX_IMAGE_BYTES) {
    host.status = host.msg('searchBoxImageRejected');
    return false;
  }
  host.releaseImage();
  host.image = { file, url: URL.createObjectURL(file) };
  host.status = host.msg('searchBoxImageAttached', { name: file.name });
  host.emit('image', { file });
  return true;
}

/** Executes clearImage for WarSearchBox. */
export function clearImage(host: SearchBoxHost): void {
  if (!host.image) return;
  host.releaseImage();
  host.emit('image', { file: null });
}

/** Executes scanImage for WarSearchBox. */
export async function scanImage(host: SearchBoxHost, source: ImageBitmapSource): Promise<string | undefined> {
  const Detector = (
    globalThis as unknown as {
      BarcodeDetector?: new () => {
        detect(image: ImageBitmapSource): Promise<{ rawValue: string }[]>;
      };
    }
  ).BarcodeDetector;
  if (!Detector) return undefined;
  try {
    const code = (await new Detector().detect(source))[0]?.rawValue;
    if (!code) return undefined;
    host.setValue(code, true);
    host.status = host.msg('searchBoxScanned', { value: code });
    host.runSearch('scan');
    return code;
  } catch {
    return undefined;
  }
}

/** Executes toggleBuilder for WarSearchBox. */
export async function toggleBuilder(host: SearchBoxHost): Promise<void> {
  host.builderOpen = !host.builderOpen;
  if (!host.builderOpen) return;
  try {
    const module = await import('./builder.js');
    const rows = module.queryToConditions(host.value);
    host.builderRows = rows.length
      ? rows
      : [{ field: '', operator: 'is', value: '' }];
    host.builderRender = (view) => module.renderBuilder(view);
    host.builderQuery = module.conditionsToQuery;
  } catch {
    host.builderRender = 'failed';
  }
}

/** Executes renderBuilderPanel for WarSearchBox. */
export function renderBuilderPanel(host: SearchBoxHost) {
  if (!host.builderOpen) return nothing;
  if (host.builderRender === 'failed')
    return html`<div class="hint" role="alert">
      ${host.msg('searchBoxLoadFailed')}
    </div>`;
  if (!host.builderRender)
    return html`<div class="hint" role="status">
      ${host.msg('searchBoxLoading')}
    </div>`;
  return host.builderRender({
    fields: parseList(host.builder),
    rows: host.builderRows,
    query: host.value,
    message: (key) => host.msg(key),
    change: (rows) => {
      host.builderRows = rows;
      host.setValue(host.builderQuery(rows), true);
    },
  });
}

/** Executes setRange for WarSearchBox. */
export function setRange(host: SearchBoxHost, range: WarSearchBoxDateRange): void {
  if (!range.from || !range.to) return;
  host.pickedRange =
    range.from <= range.to ? range : { from: range.to, to: range.from };
  host.status = host.msg('searchBoxDateRange', { ...host.pickedRange });
  host.emit('date-range', { range: host.pickedRange });
}
