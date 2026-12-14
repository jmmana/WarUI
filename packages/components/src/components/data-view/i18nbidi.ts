import { html, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { stripBidiControls } from './i18n.js';
import type { WarDataViewA11y } from './a11ynames.js';
import type { WarDataViewRowColumn } from './types.js';

type Item = Record<string, unknown>;

interface BidiHost extends HTMLElement {
  a11y?: WarDataViewA11y;
}

const plain = (raw: unknown): string =>
  typeof raw === 'string' || typeof raw === 'number' || typeof raw === 'boolean'
    ? String(raw)
    : '';

/**
 * Cell text in its own <bdi dir>: direction comes from the field or the text
 * itself (auto), and stray bidi controls cannot reorder anything outside the cell.
 */
export function bidiCell(
  host: BidiHost,
  item: Item,
  column: WarDataViewRowColumn,
): string | TemplateResult {
  const content = column.format
    ? (dataViewFeatures.formatValue?.(host as never, item, column) ?? '')
    : plain(item[column.field]);
  const dir = column.dir ?? 'auto';
  if (typeof content !== 'string')
    return html`<bdi dir=${dir}>${content}</bdi>`;
  const text = host.a11y?.stripBidiControls
    ? stripBidiControls(content)
    : content;
  return html`<bdi dir=${dir}>${text}</bdi>`;
}

registerDataViewFeatures({ bidiCell: bidiCell });
