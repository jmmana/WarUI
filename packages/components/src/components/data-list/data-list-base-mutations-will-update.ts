import { type PropertyValues } from 'lit';
import { DataListBaseLoadingPages } from './data-list-base-loading-pages.js';
import { getDataListHost } from './data-list-host.js';
import { willUpdate } from './data-list-mutations-will-update.js';

export class DataListBaseMutationsWillUpdate extends DataListBaseLoadingPages {

  protected override willUpdate(changes: PropertyValues): void { willUpdate(getDataListHost(this), changes); }
}
