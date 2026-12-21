/**
 * Meta (loaded when `meta` is set): the key and value list.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { getText } from '../result-page-text.js';
import type { ResultPageHost } from '../result-page-host.js';
import type { WarResultPageMeta } from '../result-page-types.js';

/** Formats a meta value; numbers follow the resolved locale. */
export function formatMetaValue(host: ResultPageHost, value: string | number): string {
  if (typeof value !== 'number') return getText(value);
  try {
    return new Intl.NumberFormat(host.resolvedLocale).format(value);
  } catch {
    return String(value);
  }
}

/** Renders the key and value list. */
export function render(host: ResultPageHost, meta: readonly WarResultPageMeta[]): TemplateResult | typeof nothing {
  if (!meta.length) return nothing;
  return html`<dl part="meta">
    ${meta.map(
      (row) =>
        html`<dt dir="auto">${row.label}</dt>
          <dd dir="auto">${formatMetaValue(host, row.value)}</dd>`,
    )}
  </dl>`;
}
