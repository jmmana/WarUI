import { DataViewStateSortBase } from './data-view-base-state-sort.js';
import { DataViewDataPropertiesBase } from './data-view-base-data-properties.js';
import { DataViewLayoutPropertiesBase } from './data-view-base-layout-properties.js';
import { DataViewQueryPropertiesBase } from './data-view-base-query-properties.js';
import { DataViewEventPropertiesBase } from './data-view-base-event-properties.js';

/** Reactive property table: the literal tables of the property base classes, in chain order. */
export const DATA_VIEW_PROPERTIES = {
  ...DataViewStateSortBase.properties,
  ...DataViewDataPropertiesBase.properties,
  ...DataViewLayoutPropertiesBase.properties,
  ...DataViewQueryPropertiesBase.properties,
  ...DataViewEventPropertiesBase.properties,
};
