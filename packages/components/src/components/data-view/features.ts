import type { WarDataViewQueryGroupFeatures } from './features-query-groups.js';
import type { WarDataViewViewSelectionFeatures } from './features-views-selection.js';
/**
 * Opt-in feature registry. Heavy data-view logic lives in separate modules
 * that register themselves here when imported; the barrel (exports.ts)
 * imports all of them, a lean consumer may import only `war-data-view.ts`.
 */
export interface WarDataViewFeatureSet
  extends WarDataViewQueryGroupFeatures,
    WarDataViewViewSelectionFeatures {}


export const dataViewFeatures: WarDataViewFeatureSet = {};

export function registerDataViewFeatures(set: WarDataViewFeatureSet): void {
  Object.assign(dataViewFeatures, set);
}

export const facetId = (facet: { id?: string; field: string }): string =>
  facet.id ?? facet.field;
