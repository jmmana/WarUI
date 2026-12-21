import type { WarElement } from '../../base/war-element.js';
import type { WarDataView } from './war-data-view.js';
import type { DataViewHostState } from './data-view-host-state.js';
import type { DataViewHostGetters } from './data-view-host-getters.js';
import type { DataViewHostMethods } from './data-view-host-methods.js';

/** Private members of WarDataView that the split files use. */
export interface DataViewInternals extends DataViewHostState, DataViewHostGetters, DataViewHostMethods {}

/** WarDataView as the split files see it: its public members plus DataViewInternals. */
export type DataViewHost = Pick<WarDataView, keyof WarDataView> & DataViewInternals;

/** Gives the split files typed access to the element's private members. */
export function getDataViewHost(element: WarElement): DataViewHost {
  return element as unknown as DataViewHost;
}

/** Gives the split files the element as the full WarDataView type. */
export function getDataViewElement(element: WarElement): WarDataView {
  return element as unknown as WarDataView;
}
