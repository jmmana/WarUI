/**
 * Meta (loaded when `meta` is set): the key and value list.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { text } from '../result-page-text.js';
import { getResultPageHost } from '../result-page-host.js';
import type { WarResultPageMeta } from '../result-page-types.js';
import type { WarResultPage } from '../war-result-page.js';

/** Formats a meta value; numbers follow the resolved locale. */
export function formatMetaValue(host: WarResultPage, value: string | number): string {
  if (typeof value !== 'number') return text(value);
  try {
    return new Intl.NumberFormat(getResultPageHost(host).resolvedLocale).format(value);
  } catch {
    return String(value);
  }
}

/** Renders the key and value list. */
export function render(host: WarResultPage, meta: readonly WarResultPageMeta[]): TemplateResult | typeof nothing {
  if (!meta.length) return nothing;
  return html`<dl part="meta">
    ${meta.map(
      (row) =>
        html`<dt dir="auto">${row.label}</dt>
          <dd dir="auto">${formatMetaValue(host, row.value)}</dd>`,
    )}
  </dl>`;
}
