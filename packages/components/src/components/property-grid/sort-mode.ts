/** One name for the layout and the order: `getSortMode` and `setSortMode`. */
import { isDevMode } from '../../base/dev-warn.js';
import type { GridContext } from './features/grid.js';
import { getHostDescriptors } from './host-descriptors.js';
import type {
  WarPropertySortModeName,
  WarPropertySorting,
} from './sort-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Source = 'toolbar' | 'api';

/** What a host was drawn with, to tell when the order changes. */
interface Drawn {
  readonly key: string;
  readonly name: WarPropertySortModeName;
}

const drawn = new WeakMap<WarPropertyGrid, Drawn>();
const sources = new WeakMap<WarPropertyGrid, Source>();

/** `[grouped under categories, sortMode]` of each name. */
const MODES: Readonly<
  Record<WarPropertySortModeName, readonly [boolean, string]>
> = {
  declaration: [false, 'declaration'],
  ordered: [false, 'order'],
  alphabetical: [false, 'alphabetical'],
  custom: [false, 'custom'],
  categorized: [true, 'order'],
  categorizedAlphabetical: [true, 'alphabetical'],
  categorizedCustom: [true, 'custom'],
};

/** The name of what `view`, `groupByCategory` and `sortMode` show. */
export function getSortModeName(
  host: WarPropertyGrid,
  view = host.view,
): WarPropertySortModeName {
  if (view === 'alphabetical') return 'alphabetical';
  const all = Object.values(getHostDescriptors(host).map ?? {});
  const grouped =
    host.groupByCategory ??
    Boolean(
      host.defaultCategory ||
      all.some((one) => one?.category || one?.categoryKey),
    );
  const mode = host.sortMode;
  if (mode === 'alphabetical')
    return grouped ? 'categorizedAlphabetical' : 'alphabetical';
  if (mode === 'custom') return grouped ? 'categorizedCustom' : 'custom';
  if (grouped) return 'categorized';
  // Without a `sortMode`, the rows follow `order` when there is one.
  const byOrder = mode
    ? mode === 'order'
    : all.some((one) => one?.order !== undefined);
  return byOrder ? 'ordered' : 'declaration';
}

/** Says that the next change comes from the toolbar. */
export function setSortSource(host: WarPropertyGrid, source: Source): void {
  sources.set(host, source);
}

/** `war-sort-mode-changing`; false when a listener cancels it. */
export function emitSortModeChanging(
  host: WarPropertyGrid,
  newMode: WarPropertySortModeName,
  source: Source,
): boolean {
  const oldMode = getSortModeName(host);
  const allowed = host.dispatchEvent(
    new CustomEvent('war-sort-mode-changing', {
      detail: { oldMode, newMode, source },
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  if (allowed) sources.set(host, source);
  return allowed;
}

/** Writes what shows `name`, unless it shows already or is not a mode. */
export function applySortLayout(
  host: WarPropertyGrid,
  name: WarPropertySortModeName,
): void {
  if (!Object.hasOwn(MODES, name) || getSortModeName(host) === name) return;
  // The flat alphabetical list is the `view` of the toolbar: it writes only
  // that, so that its button brings back what was there.
  if (name === 'alphabetical') {
    host.view = 'alphabetical';
    return;
  }
  const [grouped, sortMode] = MODES[name];
  host.view = 'categorized';
  host.groupByCategory = grouped;
  host.sortMode = sortMode as WarPropertyGrid['sortMode'];
  if (name === 'categorized') updateCategoryMode(host);
}

/** `categorized` puts the headings in the order their categories appear. */
function updateCategoryMode(host: WarPropertyGrid): void {
  if (host.sorting?.categoryMode) return;
  const sorting: WarPropertySorting = host.sorting ?? {};
  host.sorting = { ...sorting, categoryMode: 'firstAppearance' };
}

/** `setSortMode`: false when cancelled, or for a name that does not exist. */
export async function applySortMode(
  { host }: GridContext,
  name: WarPropertySortModeName,
  source: Source = 'api',
): Promise<boolean> {
  if (!Object.hasOwn(MODES, name)) {
    if (isDevMode())
      throw new Error(`${host.localName}: "${name}" is not a sort mode.`);
    return false;
  }
  if (getSortModeName(host) === name) {
    // Grouped is not yet `categorized` while the headings are by alphabet.
    if (name === 'categorized') updateCategoryMode(host);
    return true;
  }
  if (!emitSortModeChanging(host, name, source)) return false;
  applySortLayout(host, name);
  await host.updateComplete;
  return true;
}

/** `war-sort-mode-change`, when the order or the layout is not the drawn one. */
export function handleSortModeChange({ host, emit }: GridContext): void {
  const sortMode = host.sortMode ?? 'order';
  const direction = host.sorting?.direction;
  const key = [
    sortMode,
    direction ?? 'asc',
    host.view,
    host.groupByCategory,
  ].join();
  const before = drawn.get(host);
  if (before?.key === key) return;
  const name = getSortModeName(host);
  drawn.set(host, { key, name });
  if (!before) return;
  const detail = {
    sortMode,
    oldMode: before.name,
    newMode: name,
    source: sources.get(host) ?? 'api',
    ...(direction && { direction }),
  };
  sources.delete(host);
  queueMicrotask(() => emit('sort-mode-change', detail));
}
