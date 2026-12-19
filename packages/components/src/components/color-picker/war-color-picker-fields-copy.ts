import type { FieldsHost } from './features.js';
import { nothing, html, type TemplateResult } from 'lit';
import { opt, rec, report, problemsOf } from './war-color-picker-fields-internals.js';
import { pluginsOf, readAny } from './war-color-picker-fields-parse.js';
import { noteGamut, apply, gamutBadge } from './war-color-picker-fields-live.js';

const copyFormats = new WeakMap<FieldsHost, string>();

const copyQueue = new WeakMap<FieldsHost, Promise<unknown>>();

/** Text of the colour in a format; copyFormatter may rewrite it. */
function copyText(
  host: FieldsHost,
  format?: string,
): { format: string; text: string } {
  const fmt =
    format ?? copyFormats.get(host) ?? opt<string>(host, 'copyFormat', 'hex');
  const plugin = pluginsOf(host).formatters.find((f) => f.id === fmt);
  const text = plugin ? plugin.format(host.color) : host.formatAs(fmt);
  const formatter = rec(host).copyFormatter as
    ((f: string, t: string) => string) | undefined;
  return { format: fmt, text: formatter ? formatter(fmt, text) : text };
}

/** Copies the colour in the chosen format; selects the hex field when the clipboard is unavailable. */
export function copyColor(host: FieldsHost, format?: string): Promise<string> {
  const { format: fmt, text } = copyText(host, format);
  const run = async () => {
    host.event('copy', { format: fmt, text });
    const clip =
      opt<Clipboard | undefined>(host, 'clipboardImpl', undefined) ??
      host.ownerDocument.defaultView?.navigator.clipboard;
    try {
      if (!clip?.writeText) throw new Error('clipboard unavailable');
      await clip.writeText(text);
    } catch {
      host.event('copyFallback', { format: fmt, text });
      host.shadowRoot
        ?.querySelector<HTMLInputElement>('input[data-f="hex"]')
        ?.select();
    }
    return text;
  };
  const next = (copyQueue.get(host) ?? Promise.resolve()).then(run, run);
  copyQueue.set(host, next);
  return next;
}

/** Applies clipboard text; the first colour found in longer text wins. */
export function pasteText(host: FieldsHost, text: string): boolean {
  if (host.disabled || host.readonly) return false;
  const r = readAny(host, text);
  if (!('color' in r)) {
    report(host, 'paste', text, { reason: r.reason }, '');
    host.requestUpdate();
    return false;
  }
  problemsOf(host).delete('paste');
  noteGamut(host, text, r);
  const was = rec(host).inputSource;
  rec(host).inputSource = 'paste';
  apply(host, r.color);
  rec(host).inputSource = was;
  host.event('parse', { input: text, format: r.format, color: r.color });
  host.event('paste', { target: 'root', format: r.format });
  host.requestUpdate();
  return true;
}

/** Reads the clipboard after a user gesture and applies it. */
export async function pasteColor(host: FieldsHost): Promise<boolean> {
  const clip =
    opt<Clipboard | undefined>(host, 'clipboardImpl', undefined) ??
    host.ownerDocument.defaultView?.navigator.clipboard;
  if (
    opt<string>(host, 'clipboardReadPermission', 'prompt') === 'never' ||
    !clip?.readText
  ) {
    report(host, 'paste', '', { reason: 'unsupported' }, '');
    host.requestUpdate();
    return false;
  }
  try {
    return pasteText(host, await clip.readText());
  } catch {
    report(host, 'paste', '', { reason: 'unsupported' }, '');
    host.requestUpdate();
    return false;
  }
}

const wired = new WeakSet<FieldsHost>();

export function wirePaste(host: FieldsHost): void {
  if (wired.has(host)) return;
  wired.add(host);
  host.addEventListener('paste', (e) => {
    // The picker also dispatches its own 'paste' notification as a CustomEvent.
    if (e instanceof CustomEvent) return;
    if (!rec(host).showPasteButton && !rec(host).pasteShortcut) return;
    const origin = e.composedPath()[0] as HTMLElement | undefined;
    if (origin && /^(INPUT|TEXTAREA)$/.test(origin.tagName)) return;
    const text = e.clipboardData?.getData('text') ?? '';
    e.preventDefault();
    pasteText(host, text);
  });
}


/** Lists the copy formats: configured names plus formatter plugins. */
function listCopyFormats(host: FieldsHost): [string, string][] {
  const plugins = pluginsOf(host).formatters;
  return [
    ...(opt<string[]>(host, 'copyFormats', []).length || !plugins.length
      ? opt<string[]>(host, 'copyFormats', [])
      : [opt<string>(host, 'copyFormat', 'hex')]
    ).map((f) => [f, f]),
    ...plugins.map((f) => [f.id, f.label]),
  ] as [string, string][];
}


/** Renders the copy-format select when more than one format is offered. */
function renderCopyFormatSelect(
  host: FieldsHost,
  formats: [string, string][],
  current: string,
) {
  if (formats.length <= 1) return nothing;
  return html`<select
      aria-label="Copy format"
      data-f="copy-format"
      @change=${(e: Event) => {
        copyFormats.set(
          host,
          (e.target as HTMLSelectElement).value,
        );
        host.requestUpdate();
      }}
    >
      ${formats.map(
        ([id, label]) =>
          html`<option value=${id} ?selected=${id === current}>
            ${label}
          </option>`,
      )}
    </select>`;
}


export function actions(host: FieldsHost): TemplateResult | typeof nothing {
  const h = rec(host);
  const formats = listCopyFormats(host);
  const current =
    copyFormats.get(host) ?? opt<string>(host, 'copyFormat', 'hex');
  const note = problemsOf(host).get('paste');
  const badge = gamutBadge.get(host);
  if (!h.showCopyButton && !h.showPasteButton && !badge) return nothing;
  return html`${
    h.showCopyButton
      ? html`${
            renderCopyFormatSelect(host, formats, current)
          }<button
            type="button"
            data-copy
            aria-label=${`Copy color as ${current}`}
            @click=${() => void copyColor(host)}
          >
            Copy
          </button>`
      : nothing
  }${
    h.showPasteButton
      ? html`<button
          type="button"
          data-paste
          aria-label="Paste color"
          ?disabled=${host.disabled || host.readonly}
          @click=${() => void pasteColor(host)}
        >
          Paste
        </button>`
      : nothing
  }${
    badge ? html`<span class="badge" role="status">${badge}</span>` : nothing
  }${
    note
      ? html`<span class="err" role="status">${note.message}</span>`
      : nothing
  }`;
}
