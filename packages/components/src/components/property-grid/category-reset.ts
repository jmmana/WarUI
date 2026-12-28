/** Category headings: the badge of changed properties, and their reset. */
import { isKept } from './kept.js';
import { html, nothing } from 'lit';
import { hasDeclaredDefault } from './defaults.js';
import { getState } from './grid-state.js';
import { applyRevert } from './row-reset.js';
import { applyDefault } from './apply-default.js';
import { applyAllowedRows, applyWritten } from './reset.js';
import { applyGuardedReset } from './reset-guard.js';
import type { Outcome } from './property-commit.js';
import type { CategoryRow, GridRow, PropertyRow } from './property-rows.js';
import type { WarPropertyResetAll } from './reset-types.js';
import { createRows } from './property-rows.js';
import type { GridContext } from './features/grid.js';

type Target = NonNullable<WarPropertyResetAll['target']>;

/** Every property of each category, also of the closed ones. */
function getMembers(context: GridContext): Map<string, PropertyRow[]> {
  const state = getState(context.host);
  const found = new Map<string, PropertyRow[]>();
  let members: PropertyRow[] = [];
  for (const row of createRows({ ...context, state, all: true })) {
    if (row.kind === 'category') found.set(row.name, (members = []));
    else if (row.kind === 'property') members.push(row);
  }
  return found;
}

/** An object is counted through its properties, unless it has a default. */
const isCounted = (row: PropertyRow): boolean =>
  row.type !== 'object' || hasDeclaredDefault(row.descriptor);

/** True when the row counts for the badge in its mode. */
function isBadged(context: GridContext, row: PropertyRow): boolean {
  const mode = context.host.categoryBadgeMode ?? 'nonDefault';
  const isAway = mode !== 'dirty' && row.nonDefault === true;
  return isCounted(row) && (isAway || (mode !== 'nonDefault' && !!row.dirty));
}

/** The counts of one draw, worked out once for all its headings. */
const counts = new WeakMap<readonly GridRow[], Map<string, number>>();

function getCount(context: GridContext, name: string): number {
  const rows = getState(context.host).drawn ?? [];
  let found = counts.get(rows);
  if (!found) {
    found = new Map(
      [...getMembers(context)].map(([category, members]) => [
        category,
        members.filter((row) => isBadged(context, row)).length,
      ]),
    );
    counts.set(rows, found);
  }
  return found.get(name) ?? 0;
}

/** The rows a category reset writes, and the ones it has to leave. */
function getPlan(context: GridContext, name: string, target: Target) {
  const rows: PropertyRow[] = [];
  const skipped: string[] = [];
  const picked: string[] = [];
  for (const row of getMembers(context).get(name) ?? []) {
    const isChanged =
      row.changed || row.nonDefault || row.dirty || row.removable;
    const isCovered = picked.some((id) => row.id.startsWith(id));
    if (!isChanged || isCovered || !isCounted(row)) continue;
    const isAway =
      target === 'default' ? row.nonDefault || row.removable : row.dirty;
    const isUnable =
      target === 'default' && !hasDeclaredDefault(row.descriptor);
    if (row.readOnly || isUnable) skipped.push(row.path.join('.'));
    else if (isAway) {
      picked.push(`${row.id.slice(0, -1)},`);
      rows.push(row);
    }
  }
  return { rows, skipped };
}

/** Puts one category back, as one history step and one event. */
export function applyCategoryReset(
  context: GridContext,
  category: string,
  options: { readonly target?: Target; readonly undoable?: boolean } = {},
): Outcome {
  if (context.host.readOnly) return false;
  const { target = 'default', undoable } = options;
  const { rows, skipped } = getPlan(context, category, target);
  if (!rows.length && !skipped.length) return true;
  const isToOriginal = target === 'original';
  const restore = isToOriginal ? applyRevert : applyDefault;
  const members = getMembers(context).get(category);
  const asked = rows.map((row) => row.path);
  const write = (allowed: string[][], left: readonly string[]) => {
    const written = applyAllowedRows(context, rows, allowed, restore, {
      scope: members,
      label: context.text('propertyGridResetCategory', { name: category }),
      kind: 'category',
    });
    return applyWritten(written, ({ paths }) => {
      const detail = { category, target, paths, skipped: left };
      context.emit('category-reset', detail);
    });
  };
  const guard = { left: skipped, isToOriginal, undoable };
  return applyGuardedReset(context, 'category', asked, write, guard);
}

/** True when a reset of the category would write something. */
function canReset(context: GridContext, name: string, target: Target) {
  return getPlan(context, name, target).rows.some(
    (row) => !isKept(context, row.path, 'category', target === 'original'),
  );
}

/** The badge and the reset button of a heading with changes. */
export function renderCategoryBadge(
  context: GridContext,
  row: CategoryRow,
  active: boolean,
): unknown {
  if (!context.host.showCategoryBadges) return nothing;
  const count = getCount(context, row.name);
  if (!count) return nothing;
  const target =
    context.host.categoryBadgeMode === 'dirty' ? 'original' : 'default';
  const name = context.text('propertyGridResetCategory', { name: row.label });
  return html`<span part="badge" aria-hidden="true">${count}</span>
    <span class="hidden"
      >${context.text('propertyGridModifiedCount', { count })}</span
    >
    ${
      context.host.readOnly ||
      context.isDisabled ||
      !canReset(context, row.name, target)
        ? nothing
        : html`<button
            part="reset-category"
            type="button"
            tabindex=${active ? 0 : -1}
            aria-label=${name}
            title=${name}
            @click=${() => applyCategoryReset(context, row.name, { target })}
          >
            ↺
          </button>`
    }`;
}
