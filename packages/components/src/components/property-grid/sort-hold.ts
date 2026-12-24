/** `sorting.autoResort`: when a row may move after its value changed. */
import { getRegion } from './binding.js';
import { getRowPosition } from './aria-rows.js';
import { getState } from './grid-state.js';
import type { GridContext } from './features/grid.js';
import type { GridRow, PropertyRow, RowOptions } from './property-row.js';
import type { WarPropertyGrid } from './war-property-grid.js';

interface Drawn {
  readonly layout: string;
  readonly sorting: unknown;
  readonly ids: readonly string[];
}

interface Hold {
  /** The order of the children of each parent, as last drawn. */
  readonly orders: Map<string, Drawn>;
  /** `inSet/setSize` of every row, to tell that one moved. */
  places: Map<string, string>;
  layout: string;
  refreshed: number;
  held: boolean;
}

const holds = new WeakMap<WarPropertyGrid, Hold>();

function getHold(host: WarPropertyGrid): Hold {
  let hold = holds.get(host);
  if (!hold) {
    hold = {
      orders: new Map(),
      places: new Map(),
      layout: '',
      refreshed: 0,
      held: false,
    };
    holds.set(host, hold);
  }
  return hold;
}

/** The next draw sorts again, whatever `autoResort` says. */
export function applySortRefresh(host: WarPropertyGrid): void {
  getHold(host).refreshed++;
}

/** True when a row is waiting for the editor to close. */
export const isSortHeld = (host: WarPropertyGrid): boolean =>
  holds.get(host)?.held ?? false;

/** Forgets that a row waits; the draw that follows finds out again. */
export function applySortRelease(host: WarPropertyGrid): void {
  getHold(host).held = false;
}

/** An editor where one types is open. */
const isTyping = (host: WarPropertyGrid): boolean =>
  Boolean(
    host.shadowRoot?.activeElement?.matches(
      '[part="value"] textarea, [part="value"] input:not([type=checkbox], [type=radio], [type=color], [type=range])',
    ),
  );

/** What, when it changes, asks for a new order. */
const getLayout = (host: WarPropertyGrid): string =>
  [
    host.sortMode,
    host.view,
    host.groupByCategory,
    host.sorting?.direction,
    getHold(host).refreshed,
  ].join();

/** `rows` in the order they had, while `autoResort` does not let them move. */
export function getHeldRows(
  { host, all }: RowOptions,
  rows: PropertyRow[],
): PropertyRow[] {
  const mode = host.sorting?.autoResort ?? 'onCommit';
  if (all || !rows.length) return rows;
  const hold = getHold(host);
  const parent = JSON.stringify(rows[0]!.path.slice(0, -1));
  const before = hold.orders.get(parent);
  const layout = getLayout(host);
  const keep =
    mode !== 'immediate' &&
    before?.layout === layout &&
    (mode === 'never' ? before.sorting === host.sorting : isTyping(host));
  let next = rows;
  if (keep) {
    const rank = (row: PropertyRow) => {
      const at = before.ids.indexOf(row.id);
      return at < 0 ? before.ids.length : at;
    };
    next = [...rows].sort((a, b) => rank(a) - rank(b));
    hold.held ||= next.some((row, at) => row !== rows[at]);
  }
  const ids = next.map((row) => row.id);
  hold.orders.set(parent, { layout, sorting: host.sorting, ids });
  return next;
}

/** Says where the focused row went, when a change of value moved it. */
export function handleMovedRow(
  context: GridContext,
  rows: readonly GridRow[],
): void {
  const { host, text } = context;
  const hold = getHold(host);
  const { active } = getState(host);
  const layout = getLayout(host);
  const places = new Map(
    rows.map((row) => {
      const at = getRowPosition(row);
      return [row.id, `${at?.inSet}/${at?.setSize}`];
    }),
  );
  const was = hold.places.get(active)?.split('/');
  const is = places.get(active)?.split('/');
  const sameList = hold.layout === layout && was?.[1] === is?.[1];
  hold.places = places;
  hold.layout = layout;
  if (!was || !is || !sameList || was[0] === is[0]) return;
  const name = rows.find((row) => row.id === active)!.label;
  const values = { name, position: is[0]!, total: is[1]! };
  // After the news of the new value, which the region would drop otherwise.
  setTimeout(
    () => getRegion(host).announce(text('propertyGridResorted', values)),
    200,
  );
}
