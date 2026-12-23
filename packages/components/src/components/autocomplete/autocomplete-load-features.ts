/** Loads the optional features a property asks for, when nothing imported them. */
import { devWarn } from '../../base/dev-warn.js';
import {
  hasAutoCompleteFeature,
  type AutoCompleteFeatureMap,
} from './autocomplete-features.js';

type Needed = readonly (keyof AutoCompleteFeatureMap)[];

/** The properties that need a feature once they are set, with its features. */
const NEEDS: readonly (readonly [string, Needed])[] = [
  ['dataSource', ['async']],
  ['adapter', ['async']],
  ['multiple', ['multi', 'tags']],
  ['groupBy', ['groups', 'lists']],
  ['virtualScroll', ['virtual', 'lists']],
  ['getOptionHeight', ['virtual', 'lists']],
  ['scopes', ['scope']],
  ['scopePrefixes', ['scope']],
  ['showScopeCounts', ['scope']],
  ['recentSearches', ['sections', 'history', 'security']],
  ['emptyQuery', ['sections', 'history', 'security']],
  ['suggestionProviders', ['sections', 'history', 'security']],
  ['treeData', ['tree', 'treeview']],
  ['validators', ['validation']],
  ['asyncValidators', ['validation']],
  ['schema', ['validation']],
  ['sanitizePaste', ['security']],
  ['preset', ['extras']],
  ['resolveValue', ['extras']],
  ['resolveValues', ['extras']],
];

/** Whether a property in use needs a feature that is not there yet. */
function isFeatureMissing(host: object): boolean {
  const values = host as Record<string, unknown>;
  const isMissing = (features: Needed) =>
    features.some((feature) => !hasAutoCompleteFeature(feature));
  const presentation = values['presentationMode'];
  if (presentation !== 'popup' && presentation !== 'dropdown')
    if (isMissing(['sheet'])) return true;
  return NEEDS.some(
    ([name, features]) => Boolean(values[name]) && isMissing(features),
  );
}

/**
 * Starts loading every feature when the host needs one that nothing imported.
 * Resolves with false when the code could not be downloaded.
 */
export function loadNeededFeatures(host: object): Promise<boolean> | undefined {
  if (!isFeatureMissing(host)) return undefined;
  return import('./autocomplete-feature-all.js').then(
    () => true,
    (error: unknown) => {
      devWarn('war-autocomplete', `a feature failed to load: ${String(error)}`);
      return false;
    },
  );
}
