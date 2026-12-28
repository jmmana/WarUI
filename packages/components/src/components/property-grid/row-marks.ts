/** How a row shows that it is away from its default or from its original. */
import { html, nothing } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { getContainedCount } from './contains.js';
import { hasDeclaredDefault } from './defaults.js';
import { getState } from './grid-state.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyIndicatorRenderer } from './reset-types.js';
import type { PropertyRow } from './property-rows.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** True once either indicator option is set: they replace the usual marks. */
const hasIndicators = (host: WarPropertyGrid): boolean =>
  host.nonDefaultIndicator !== undefined || host.dirtyIndicator !== undefined;

/** True when only some of several objects are modified. */
const isPartly = (host: WarPropertyGrid, row: PropertyRow): boolean =>
  !!row.modifiedOn && row.modifiedOn < getState(host).targets.length;

/** The two states of a row, each with the indicator chosen for it. */
function getStates(host: WarPropertyGrid, row: PropertyRow) {
  return [
    {
      name: 'nondefault',
      isOn: row.nonDefault === true,
      style: host.nonDefaultIndicator ?? 'bold',
    },
    {
      name: 'dirty',
      isOn: host.trackDirty !== false && row.dirty === true,
      style: host.dirtyIndicator ?? 'bar',
    },
  ];
}

/** The classes of the label. */
export function getLabelClass(context: GridContext, row: PropertyRow): string {
  const { host } = context;
  const names = ['label'];
  // A parent that only holds modified properties is never bold.
  if (getContainedCount(context, row)) return 'label war-pg-highlight';
  if (hasIndicators(host)) {
    // Takes away the bold of a changed row; the indicator says what is bold.
    names.push('war-pg-highlight');
    const isBold = getStates(host, row).some(
      (state) => state.isOn && state.style === 'bold',
    );
    if (isBold) names.push('war-pg-bold');
    return names.join(' ');
  }
  // With the option set, bold follows it and not the changed rows.
  if (host.highlightNonDefault !== undefined) names.push('war-pg-highlight');
  if (host.highlightNonDefault && row.nonDefault)
    names.push('war-pg-nondefault');
  if (host.trackDirty !== false && row.dirty) names.push('war-pg-dirty');
  return names.join(' ');
}

/** What the app draws for a row; undefined when it fails. */
function renderOwn(
  host: WarPropertyGrid,
  draw: WarPropertyIndicatorRenderer,
  row: PropertyRow,
): unknown {
  const state = {
    path: row.path.map(String),
    dirty: row.dirty === true,
    nonDefault: row.nonDefault === true,
  };
  try {
    return draw(state);
  } catch (error) {
    devWarn(host.localName, `The indicator renderer failed: ${String(error)}`);
    return undefined;
  }
}

/** One mark, hidden from screen readers: the description says the state. */
const renderMark = (shape: string, name: string) =>
  html`<span class="mark mark-${shape} ${name}" aria-hidden="true"></span>`;

/** Says that a row inherits, or is set although it equals its default. */
function renderPresence(context: GridContext, row: PropertyRow): unknown {
  const { host, text } = context;
  if (row.unset)
    return html`<span part="unset" aria-hidden="true"
      >${text('propertyGridUsingDefault')}</span
    >`;
  const isExplicit =
    host.showExplicitDefaults &&
    !row.nonDefault &&
    hasDeclaredDefault(row.descriptor);
  return isExplicit
    ? html`<span part="explicit">${text('propertyGridExplicit')}</span>`
    : nothing;
}

/** The dot, the bars or the hollow mark of the changes. */
function renderStateMarks(context: GridContext, row: PropertyRow): unknown {
  const { host } = context;
  const count = getContainedCount(context, row);
  if (count)
    return html`<span
        part="contains"
        class="mark mark-contains"
        aria-hidden="true"
      ></span
      ><span class="hidden"
        >${context.text('propertyGridContains', { count })}</span
      >`;
  if (!hasIndicators(host))
    return row.changed && host.showModifiedIndicator !== false
      ? html`<span
            class="dot${isPartly(host, row) ? ' partial' : ''}"
            aria-hidden="true"
          ></span
          ><span class="hidden">${context.text('propertyGridChanged')}</span>`
      : nothing;
  const part = isPartly(host, row) ? ' partial' : '';
  const marks = getStates(host, row).map(({ name, isOn, style }) => {
    // Bold cannot say "only some": a partial state gets its own mark.
    if (isOn && style === 'bold' && part && name === 'nondefault')
      return renderMark('dot', name + part);
    if (!isOn || style === 'bold' || style === 'none') return nothing;
    if (typeof style !== 'function') return renderMark(style, name + part);
    // A renderer that throws falls back to the dot.
    return renderOwn(host, style, row) ?? renderMark('dot', name + part);
  });
  const own = host.indicatorRenderer;
  const isChanged = row.nonDefault === true || row.dirty === true;
  return [marks, own && isChanged ? renderOwn(host, own, row) : nothing];
}

/** The marks after the name of a row. */
export const renderMarks = (
  context: GridContext,
  row: PropertyRow,
): unknown => [renderStateMarks(context, row), renderPresence(context, row)];

/** The message keys a screen reader hears about the changes of a row. */
export function getMarkKeys(host: WarPropertyGrid, row: PropertyRow): string[] {
  if (row.pending) return [];
  const keys = [];
  const isTold = host.highlightNonDefault || hasIndicators(host);
  if (isTold && row.nonDefault) keys.push('propertyGridNonDefault');
  if (row.unset) keys.push('propertyGridUsingDefault');
  if (host.trackDirty !== false && row.dirty) keys.push('propertyGridDirty');
  if (!keys.length && row.changed) keys.push('propertyGridModified');
  return keys;
}
