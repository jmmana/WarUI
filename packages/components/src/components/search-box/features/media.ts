import { handleSearchRun } from '../search-box-query.js';
import { msg } from '../search-box-api.js';
import { html, nothing } from 'lit';
import { parseList } from '../query.js';
import { browserRecognizer } from '../search-box-constants.js';
import type { SearchBoxHost } from '../search-box-host.js';

/** Voice input, barcode scanning and the query builder of the search box. */
/** Starts voice input, or stops it while listening. */
export function toggleVoice(host: SearchBoxHost): void {
  if (host.listening) {
    closeVoice(host);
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
    handleSearchRun(host, 'voice');
  };
  recognition.onerror = (event) => {
    const error = (event as { error?: string }).error ?? 'unknown';
    host.status = msg(host, 'searchBoxVoiceError', { error });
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
  host.status = msg(host, 'searchBoxListening');
  host.emit('voice', { state: 'listening' });
}

/** Stops voice input, if any. */
export function closeVoice(host: SearchBoxHost): void {
  const recognition = host.recognition;
  host.recognition = undefined;
  if (!recognition) return;
  if (host.listening) recognition.stop();
  host.listening = false;
}

/** Reads a barcode from a picture and searches for it. */
export async function handleImageScan(host: SearchBoxHost, source: ImageBitmapSource): Promise<string | undefined> {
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
    host.status = msg(host, 'searchBoxScanned', { value: code });
    handleSearchRun(host, 'scan');
    return code;
  } catch {
    return undefined;
  }
}

/** Opens or closes the query builder, loading it on first use. */
export async function toggleBuilder(host: SearchBoxHost): Promise<void> {
  host.builderOpen = !host.builderOpen;
  if (!host.builderOpen) return;
  try {
    const module = await import('../builder.js');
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

/** The open query builder. */
export function render(host: SearchBoxHost) {
  if (!host.builderOpen) return nothing;
  if (host.builderRender === 'failed')
    return html`<div class="hint" role="alert">
      ${msg(host, 'searchBoxLoadFailed')}
    </div>`;
  if (!host.builderRender)
    return html`<div class="hint" role="status">
      ${msg(host, 'searchBoxLoading')}
    </div>`;
  return host.builderRender({
    fields: parseList(host.builder),
    rows: host.builderRows,
    query: host.value,
    message: (key) => msg(host, key),
    change: (rows) => {
      host.builderRows = rows;
      host.setValue(host.builderQuery(rows), true);
    },
  });
}
