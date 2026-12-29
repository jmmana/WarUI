/** One category heading or property row. */
import { renderCategoryBadge } from './category-reset.js';
import { html, nothing, type TemplateResult } from 'lit';
import type { CategoryRow, PropertyRow } from './property-rows.js';
import { getRowPosition } from './aria-rows.js';
import { isAddedRow } from './dynamic-properties.js';
import { isRevealedRow } from './history-reveal.js';
import { getState } from './grid-state.js';
import { sourceHooks } from './source-hook.js';
import { getLabelClass, renderMarks } from './row-marks.js';
import { getFailures } from './multi-validation.js';
import { getErrorId, renderEditor } from './editor-render.js';
import { getLabelId, getReasonId, getStateId } from './row-ids.js';
import { renderRowDescription } from './help-text.js';
import { renderInfoButton } from './info-tip.js';
import {
  loadOptional,
  setCategory,
  type GridContext,
} from './features/grid.js';
import { closeLoad } from './lazy-values.js';
import { renderControls } from './value-direction.js';
import { emitToggleNews, renderLabel } from './row-label.js';
import { renderRestoreButtons } from './row-reset.js';
import { getPreviousId, renderStruck, renderUnder } from './row-diff.js';
import { openPinMenu, renderPinMenu } from './pinning.js';
import { renderStatusRow } from './lazy-rows.js';
import { getRowDescription } from './row-description.js';
import { resolveOutsideEdit } from './refresh.js';
import { isRenamable, renderConflict, renderKey } from './name-render.js';
import type * as Collections from './features/collections.js';

/** Opens or closes a category, object or array. */
export function toggleRow(
  context: GridContext,
  row: CategoryRow | PropertyRow,
): void {
  if (row.kind === 'category') {
    emitToggleNews(context, row.label, !row.expanded);
    return setCategory(context, row.name, !row.expanded);
  }
  const { open } = getState(context.host);
  const opened = !open.delete(row.id);
  emitToggleNews(context, row.label, opened);
  if (opened) open.add(row.id);
  else closeLoad(context.host, row.id);
  context.emit(`row-${opened ? 'expanded' : 'collapsed'}`, {
    key: row.path.join('.'),
  });
  context.host.requestUpdate();
}

function renderChevron(context: GridContext, row: CategoryRow | PropertyRow) {
  const icon = context.host.caretIcon?.(row.expanded);
  const isKept = row.kind === 'property' && row.descriptor.mirrorIcon === false;
  return html`<span
    class=${icon === undefined ? 'chevron' : 'chevron custom'}
    data-open=${row.expanded}
    data-mirror=${isKept ? 'false' : 'true'}
    aria-hidden="true"
    @click=${() => toggleRow(context, row)}
    >${icon ?? nothing}</span
  >`;
}

/** Renders a category heading row. */
export function renderCategory(
  context: GridContext,
  row: CategoryRow,
  active: boolean,
): TemplateResult {
  return html`<div
    part="category"
    role="row"
    data-row=${row.id}
    tabindex=${active ? 0 : -1}
    aria-level="1"
    aria-rowindex=${getRowPosition(row)?.index ?? nothing}
    aria-posinset=${getRowPosition(row)?.inSet ?? nothing}
    aria-setsize=${getRowPosition(row)?.setSize ?? nothing}
    aria-expanded=${row.expanded}
    @dblclick=${() => toggleRow(context, row)}
  >
    <div role="gridcell" aria-colspan="2">
      ${renderChevron(context, row)}<span
        class="heading"
        dir="auto"
        title=${row.label}
        >${renderLabel(context, row.label)}</span
      >
      <span class="count">${row.count}</span>
      ${renderCategoryBadge(context, row, active)}
    </div>
  </div>`;
}

/** True when the user cannot edit the row. */
export const isLockedRow = (context: GridContext, row: PropertyRow): boolean =>
  row.readOnly || context.isDisabled || context.host.readOnly;

/** A cell takes the focus only with `navigationMode: 'cell'`. */
const getCell = ({ host }: GridContext, name: string) =>
  host.navigationMode === 'cell' ? name : nothing;

function renderName(context: GridContext, row: PropertyRow): TemplateResult {
  const required = row.descriptor.required;
  return html`<div
    part="name"
    role="rowheader"
    data-cell=${getCell(context, 'name')}
    tabindex=${getCell(context, 'name') ? -1 : nothing}
  >
    ${row.expandable ? renderChevron(context, row) : html`<span class="gap"></span>`}
    ${
      isRenamable(context, row) && !isLockedRow(context, row)
        ? renderKey(
            context,
            row,
            row.id === getState(context.host).active ? 0 : -1,
          )
        : html`<span
            class=${getLabelClass(context, row)}
            id=${getLabelId(row)}
            dir="auto"
            title=${row.label}
            >${renderLabel(context, row.label)}</span
          >`
    }
    ${renderBadges(context, row)}${renderRowDescription(context, row)}
    ${renderInfoButton(context, row, row.id === getState(context.host).active)}
    ${
      required
        ? html`<span class="required" aria-hidden="true">*</span
            ><span class="hidden"
              >${context.text('propertyGridIsRequired')}</span
            >`
        : nothing
    }
    ${renderMarks(context, row)}
  </div>`;
}

/** The lock of a property that says why, and the mark of a hidden one. */
function renderBadges(context: GridContext, row: PropertyRow): unknown {
  const reason = row.readOnly ? row.descriptor.readOnlyReason : undefined;
  return html`${
    reason
      ? html`<span class="lock" title=${reason} aria-hidden="true">🔒</span
          ><span class="hidden" id=${getReasonId(row)}>${reason}</span>`
      : nothing
  }${
    row.hidden
      ? html`<span class="badge">${context.text('propertyGridHidden')}</span>`
      : nothing
  }`;
}

/** The reset button of a changed property, and the buttons of an array. */
function renderActions(
  context: GridContext,
  row: PropertyRow,
  tab: number,
): unknown {
  if (isLockedRow(context, row)) return nothing;
  const collections =
    row.item || (row.type === 'array' && row.expandable)
      ? loadOptional<typeof Collections>(context.host, 'collections')
      : undefined;
  return html`${collections?.renderActions(context, row, tab) ?? nothing}${renderRestoreButtons(context, row, tab)}`;
}

/** The message of the row and, with several objects, who fails. */
const renderError = (context: GridContext, row: PropertyRow) =>
  html`<div part="error" id=${getErrorId(row)}>${row.message}</div>
    ${renderFailures(context, row)}`;

/** The failing objects, one by one. */
function renderFailures(context: GridContext, row: PropertyRow): unknown {
  const failed = getFailures(context.host, row.path);
  if (!failed.length) return nothing;
  return html`<details part="failures">
    <summary>${context.text('propertyGridFailing')}</summary>
    <ul>
      ${failed.map((one) => html`<li>${one.name}: ${one.message}</li>`)}
    </ul>
  </details>`;
}

/** The parts of a property row, which style its state. */
function getRowParts(
  context: GridContext,
  row: PropertyRow,
  active: boolean,
): string {
  const parts = ['row'];
  const marked = row.changed && context.host.showModifiedIndicator !== false;
  if (marked) parts.push('changed');
  if (row.pending) parts.push('pending');
  if (row.recomputed) parts.push('recomputed');
  if (row.message) parts.push('invalid');
  if (active) parts.push('active');
  if (row.hidden) parts.push('hidden');
  if (isAddedRow(context.host, row.id)) parts.push('added');
  if (isRevealedRow(context.host, row.id)) parts.push('revealed');
  return parts.join(' ');
}

/** A right click on the row, outside its editor, opens its menu. */
function handleRowMenu(
  context: GridContext,
  row: PropertyRow,
  event: Event,
): void {
  const from = event.composedPath()[0] as Element;
  if (from.matches('input, textarea, select')) return;
  if (openPinMenu(context, row)) event.preventDefault();
}

/** The cell of the editor, with what it says and what goes under it. */
function renderValue(
  context: GridContext,
  row: PropertyRow,
  tab: number,
  conflict: unknown,
): TemplateResult {
  // `aria-describedby` wins over `aria-description`: it has to carry both.
  const previous = getPreviousId(context, row);
  const said = getRowDescription(context, row);
  return html`<div
    part="value"
    role="gridcell"
    data-cell=${getCell(context, 'value')}
    tabindex=${getCell(context, 'value') ? -1 : nothing}
    aria-readonly=${isLockedRow(context, row) ? 'true' : nothing}
    aria-required=${row.descriptor.required ? 'true' : nothing}
    aria-busy=${row.busy ? 'true' : nothing}
    aria-description=${(!previous && said) || nothing}
    aria-describedby=${
      previous ? `${previous}${said ? ` ${getStateId(row)}` : ''}` : nothing
    }
  >
    ${
      previous && said
        ? html`<span class="hidden" id=${getStateId(row)}>${said}</span>`
        : nothing
    }
    <div class="line">
      ${renderStruck(context, row)}${renderEditor(context, row, tab)}${renderActions(context, row, tab)}
    </div>
    ${renderControls(context, row)} ${renderUnder(context, row)}
    ${row.message ? renderError(context, row) : nothing}
    ${conflict ? renderConflict(context, row) : nothing}
    ${sourceHooks.get(context.host)?.render(context, row)}
    ${renderPinMenu(context, row)}
  </div>`;
}

/** Renders one property row. */
export function renderRow(
  context: GridContext,
  row: PropertyRow,
  active: boolean,
): TemplateResult {
  const tab = active ? 0 : -1;
  if (row.type === 'status') return renderStatusRow(context, row, tab);
  // Read before the editor, which may drop the typed text.
  const conflict = resolveOutsideEdit(context.host, row, (value) =>
    context.text('propertyGridUpdatedOutside', { name: row.label, value }),
  );
  const position = getRowPosition(row);
  return html`<div
    part=${getRowParts(context, row, active)}
    role="row"
    data-row=${row.id}
    tabindex=${tab}
    aria-level=${row.level}
    aria-rowindex=${position?.index ?? nothing}
    aria-posinset=${position?.inSet ?? nothing}
    aria-setsize=${position?.setSize ?? nothing}
    aria-busy=${row.busy ? 'true' : nothing}
    aria-description=${
      row.pinned ? context.text('propertyGridPinnedRow') : nothing
    }
    @contextmenu=${(event: Event) => handleRowMenu(context, row, event)}
    aria-expanded=${row.expandable ? String(row.expanded) : nothing}
    style="--_level:${row.level - 1}"
  >
    ${renderName(context, row)} ${renderValue(context, row, tab, conflict)}
  </div>`;
}
