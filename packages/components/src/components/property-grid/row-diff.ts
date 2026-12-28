/** `inlineDiff`: what the row held before, beside what it holds now. */
import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { formatChange } from './change-text.js';
import { getGivenValues } from './kept.js';
import { isEqual } from './object-path.js';
import { getDiffId } from './row-ids.js';
import type { PropertyRow } from './property-rows.js';
import type { WarPropertyInlineDiff } from './reset-types.js';
import type { GridContext } from './features/grid.js';

/** The mode when this row has something to compare, else nothing. */
function getMode(
  context: GridContext,
  row: PropertyRow,
): WarPropertyInlineDiff | undefined {
  const { inlineDiff, diffAgainst } = context.host;
  if (!inlineDiff || inlineDiff === 'off' || row.type === 'object') return;
  const isAway = diffAgainst === 'default' ? row.nonDefault : row.dirty;
  return isAway ? inlineDiff : undefined;
}

/** The id the editor points to, when the row shows an old value. */
export const getPreviousId = (
  context: GridContext,
  row: PropertyRow,
): string | undefined => (getMode(context, row) ? getDiffId(row) : undefined);

/** The swatch of a colour, beside its text. */
const renderSwatch = (row: PropertyRow, value: unknown) =>
  row.type === 'color' || row.descriptor.editor === 'color'
    ? html`<span
        class="swatch"
        aria-hidden="true"
        style=${styleMap({ backgroundColor: String(value) })}
      ></span>`
    : nothing;

function renderPrevious(
  context: GridContext,
  row: PropertyRow,
  mode: WarPropertyInlineDiff,
): TemplateResult {
  const isToDefault = context.host.diffAgainst === 'default';
  const [value, ...others] = getGivenValues(context, row.path, !isToDefault);
  const isMixed = others.some((other) => !isEqual(other, value));
  const text = isMixed
    ? context.text('propertyGridMixed')
    : formatChange(context, row.path, value);
  const said = context.text('propertyGridPreviously', { value: text });
  const isTip = mode === 'tooltip';
  return html`<span
    part="previous"
    class="previous ${mode}${isTip ? ' tip' : ''}"
    id=${getDiffId(row)}
    role=${isTip ? 'tooltip' : nothing}
    popover=${isTip ? 'manual' : nothing}
    title=${isTip ? nothing : text}
    >${isMixed ? nothing : renderSwatch(row, value)}${
      isTip
        ? said
        : html`<s aria-hidden="true">${text}</s
            ><span class="hidden">${said}</span>`
    }</span
  >`;
}

/** The old value inside the line of the editor. */
export function renderStruck(context: GridContext, row: PropertyRow): unknown {
  const mode = getMode(context, row);
  return mode === 'strikethrough'
    ? renderPrevious(context, row, mode)
    : nothing;
}

/** The old value under the editor, or in its tooltip. */
export function renderUnder(context: GridContext, row: PropertyRow): unknown {
  const mode = getMode(context, row);
  return mode && mode !== 'strikethrough'
    ? renderPrevious(context, row, mode)
    : nothing;
}
