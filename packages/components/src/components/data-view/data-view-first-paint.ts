/** The first paint while the saved layout or the breakpoint code is on its way. */
import { featureModule, loadFeature } from '../../base/features.js';
import type { DataViewHost } from './data-view-host.js';
import { getSelectionOptions } from './selection-options.js';

/**
 * Holds the first paint until the code that decides the layout is here, so it
 * does not jump. A failed load releases it with the current layout. What the
 * user changes meanwhile is kept over the saved value.
 */
export async function handleFirstPaint(host: DataViewHost): Promise<void> {
  host.persistBefore = [host.layout, host.density, host.gridColumns];
  await Promise.all([
    host.persistLayout ? loadFeature(host, 'persistedLayout') : undefined,
    host.breakpoints ? loadFeature(host, 'breakpoints') : undefined,
  ]);
}

/** The features whose code decides what a list draws, and when a list needs each. */
const DRAWN: Readonly<Record<string, (host: DataViewHost) => boolean>> = {
  a11y: (host) =>
    !!host.a11y || !!host.a11yRole || !!host.keyboardNavigation?.enabled,
  facets: (host) => host.facets.length > 0,
  // A filter the server applies does not wait for the local filter code.
  query: (host) =>
    (!!host.filterExpression && host.mode !== 'server' && !host.remoteOperations.filter) ||
    !!host.fuzzy?.enabled ||
    !!host.searchSensitivity ||
    (!!host.urlSync && host.urlSync.enabled !== false),
  look: (host) =>
    host.density !== 'standard' ||
    host.hasAttribute('dir') ||
    !!(host.theme || host.locale || host.messages || host.formatting || host.indexBar || host.a11y) ||
    host.rowColumns.some((column) => !!column.format),
  editing: (host) => !!host.editing || !!host.reorderable,
  paging: (host) => !!(host.paging || (host.rawSource && !host.dataSource)),
  // A template that takes the context may render HTML with it.
  html: (host) =>
    !host.sanitizer &&
    [host.itemTemplate, host.cardTemplate, ...Object.values(host.templates), ...Object.values(host.layoutTemplates)]
      .some((template) => (template?.length ?? 0) > 2),
  localGroups: (host) =>
    !!(host.treeData || host.detail || host.groupOptions || (host.groupBy && !host.grouped)),
  state: (host) => !!host.stateOptions,
  selection: (host) =>
    !!getSelectionOptions(host) ||
    host.selectionMode !== 'multi' ||
    !!host.groupOptions?.groupSelectable,
};

/** Per host, the features that could not download: it draws without them. */
const failed = new WeakMap<DataViewHost, Set<string>>();

/** The features the next draw needs and that have not arrived yet. */
export function getPendingParts(host: DataViewHost): string[] {
  return Object.keys(DRAWN).filter(
    (name) =>
      DRAWN[name]!(host) &&
      !failed.get(host)?.has(name) &&
      !featureModule(host, name),
  );
}

/**
 * Holds a draw until the parts it needs arrive, so nothing is drawn and then
 * moved, and no control shows before it works: a first draw waits, a list on
 * screen keeps what it shows.
 */
export async function handlePartsLoad(host: DataViewHost, names: string[]): Promise<void> {
  await Promise.all(
    names.map(async (name) => {
      if (await loadFeature(host, name)) return;
      const lost = failed.get(host) ?? new Set<string>();
      failed.set(host, lost.add(name));
    }),
  );
}
