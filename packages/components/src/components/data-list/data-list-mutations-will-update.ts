import type { PropertyValues } from 'lit';
import type { DataListHost } from './data-list-host.js';
import { applyGroupingChanges,applyLoadChanges,applyModeChanges,applyModelChanges,applyPresentationChanges,reconcileWithProfile,resetDataForQuery } from './data-list-will-update-steps.js';

/** Executes checkMutations for WarDataList. */
export function checkMutations(host: DataListHost): void {
  if (
    host.trackingMode !== 'immutable' ||
    !(import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV
  )
    return;
  if (
    host.rows
      .slice(0, 20)
      .some((row) => row.checksum !== host.checksum(row.item))
  ) {
    console.warn(
      'WarDataList immutable mode requires new item and array references.',
    );
  }
}

/** Executes willUpdate for WarDataList. */
export function willUpdate(host: DataListHost, changes: PropertyValues): void {
  host.layoutWillUpdate(changes);
  applyModelChanges(host, changes);
  applyModeChanges(host, changes);
  const query = ['start', 'count', 'sort', 'filter', 'cursor'].some((name) =>
    changes.has(name),
  );
  const localQuery =
    host.activeMode === 'client' && host.hasSnapshot && !!host.dataProvider;
  if (query && localQuery) host.dirty = true;
  resetDataForQuery(host, changes, query);
  applyLoadChanges(host, changes, query, localQuery);
  if (
    host.activeMode === 'client' &&
    !host.dataProvider &&
    (query || changes.has('clientSort') || changes.has('clientFilter'))
  )
    host.dirty = true;
  applyPresentationChanges(host, changes);
  applyGroupingChanges(host, changes);
  if (host.dirty) reconcileWithProfile(host);
  else host.checkMutations();
}
