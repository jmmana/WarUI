import type { WarElement } from '../../base/war-element.js';
import type { DataListHostGetters } from './data-list-host-getters.js';
import type { DataListHostMethods } from './data-list-host-methods.js';
import type { DataListHostState } from './data-list-host-state.js';
import type { WarDataList } from './war-data-list.js';

/** Private members of WarDataList that the split files use. */
export interface DataListInternals extends DataListHostState, DataListHostGetters, DataListHostMethods {}

/** WarDataList as the split files see it: its public members plus DataListInternals. */
export type DataListHost = Pick<WarDataList, keyof WarDataList> & DataListInternals;

/** Gives the split files typed access to the element's private members. */
export function getDataListHost(element: WarElement): DataListHost {
  return element as unknown as DataListHost;
}
