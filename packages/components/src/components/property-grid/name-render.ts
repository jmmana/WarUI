/** The parts of a row for Map keys, cycles and outside changes. */
import { html, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { createRenamedMap, isMapToken, resolveMapKey } from './builtins.js';
import { getPath, resolveKey } from './object-path.js';
import { applyValue } from './property-commit.js';
import { resolveConflict } from './refresh.js';
import { getState } from './grid-state.js';
import { formatScalar } from './property-infer.js';
import type { PropertyRow } from './property-row.js';
import type { GridContext } from './features/grid.js';

/** True when the name of the row is a Map key that may be typed over. */
export const isRenamable = (context: GridContext, row: PropertyRow): boolean =>
  Boolean(context.host.collections?.mapKeyEditable) &&
  isMapToken(row.path.at(-1)!) &&
  typeof resolveMapKey(row.path.at(-1)!) === 'string';

function applyRename(
  context: GridContext,
  row: PropertyRow,
  input: HTMLInputElement,
): void {
  const from = resolveMapKey(row.path.at(-1)!);
  const path = row.path.slice(0, -1);
  const [target] = getState(context.host).targets;
  const map = getPath(target, path) as Map<unknown, unknown>;
  const to = input.value;
  if (to === from) return;
  if (!to || map.has(to)) {
    input.value = String(from);
    input.setCustomValidity(context.text('propertyGridDuplicate'));
    input.reportValidity?.();
    return;
  }
  input.setCustomValidity('');
  void applyValue(context, path, createRenamedMap(map, from, to), 'user');
}

/** The key of a Map entry as an input. */
export function renderKey(
  context: GridContext,
  row: PropertyRow,
  tab: number,
): TemplateResult {
  return html`<input
    class="key"
    dir="auto"
    tabindex=${tab}
    aria-label=${context.text('propertyGridKey', { name: row.label })}
    .value=${live(row.label)}
    @change=${(e: Event) =>
      applyRename(context, row, e.target as HTMLInputElement)}
  />`;
}

/** The dotted name of the row a circular value points back to. */
export const formatLink = (link: readonly string[]): string =>
  ['root', ...link.map((key) => String(resolveKey(key)))].join('.');

/** The kept and the outside value, to choose from. */
export function renderConflict(
  context: GridContext,
  row: PropertyRow,
): TemplateResult | undefined {
  const state = getState(context.host);
  if (context.host.conflictPolicy !== 'prompt') return undefined;
  if (state.conflict?.id !== row.id) return undefined;
  const mine = (state.typing as HTMLInputElement | undefined)?.value ?? '';
  const theirs = formatScalar(state.conflict.theirs);
  return html`<div part="conflict" role="alert">
    ${context.text('propertyGridConflict', { theirs, mine })}
    <button type="button" @click=${() => resolveConflict(context.host, false)}>
      ${context.text('propertyGridKeepMine', { value: mine })}
    </button>
    <button type="button" @click=${() => resolveConflict(context.host, true)}>
      ${context.text('propertyGridTakeTheirs', { value: theirs })}
    </button>
  </div>`;
}
