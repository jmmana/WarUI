import { html, nothing } from 'lit';
import type { WarTextBox } from '../war-text-box.js';
import type { TextBoxInternals } from './internals.js';

const runs = new WeakMap<WarTextBox, AbortController>();
const text = (host: WarTextBox) => (host as unknown as TextBoxInternals).text;

/** The part of `inlineHint` not typed yet. */
export function rest(host: WarTextBox): string {
  const value = text(host);
  return value && host.inlineHint.startsWith(value)
    ? host.inlineHint.slice(value.length)
    : '';
}

/** Accepts the inline completion hint. */
export function accept(host: WarTextBox): void {
  if (!rest(host)) return;
  host.setValue(host.inlineHint, { emit: true });
}

/** Asks `suggestionProvider`; a newer query aborts the older one. */
export async function suggest(host: WarTextBox, query: string): Promise<void> {
  if (!host.suggestionProvider) return;
  runs.get(host)?.abort();
  const run = new AbortController();
  runs.set(host, run);
  try {
    const found = await host.suggestionProvider(query, run.signal);
    if (!run.signal.aborted) host.suggestions = found;
  } catch {
    if (!run.signal.aborted) host.suggestions = [];
  }
}

export function stop(host: WarTextBox): void {
  runs.get(host)?.abort();
}

/** The inline hint note, or the datalist of suggestions. */
export function render(host: WarTextBox, which: 'hint' | 'list', id: string) {
  if (which === 'list')
    return host.suggestions
      ? html`<datalist id=${`${id}-list`}>
          ${host.suggestions.map((item) => html`<option value=${item}></option>`)}
        </datalist>`
      : nothing;
  const hint = rest(host);
  return hint
    ? html`<div class="note" part="inline-hint" aria-hidden="true">
        ${text(host)}<b>${hint}</b> ⇥
      </div>`
    : nothing;
}
