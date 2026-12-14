/**
 * Modular features (A14-F13). By default every feature is on. An application
 * that calls `registerFeatures(...)` opts into explicit mode: only the listed
 * features are active, the options of the others are ignored with one
 * development warning each, and nothing crashes. Each feature is a separate
 * module, so a bundler drops the ones the application never imports.
 */
import { devWarn } from '../../base/dev-warn.js';

export interface TreeFeature {
  readonly name: string;
  /** Grid options that only mean something when the feature is registered. */
  readonly options: readonly string[];
}

export const SelectionFeature: TreeFeature = {
  name: 'selection',
  options: [
    'selectionMode',
    'selectedKeys',
    'defaultSelectedKeys',
    'selectionCascade',
  ],
};
export const SortFeature: TreeFeature = {
  name: 'sort',
  options: ['sortModel', 'defaultSortModel', 'controlledSort'],
};
export const FilterFeature: TreeFeature = {
  name: 'filter',
  options: ['filterModel'],
};
export const EditFeature: TreeFeature = {
  name: 'edit',
  options: ['editMode', 'editTriggers', 'startEditOnType'],
};
export const ExportFeature: TreeFeature = {
  name: 'export',
  options: ['exportOptions', 'importOptions', 'printOptions'],
};

export const TREE_FEATURES: readonly TreeFeature[] = [
  SelectionFeature,
  SortFeature,
  FilterFeature,
  EditFeature,
  ExportFeature,
];

let registered: Set<string> | null = null;
const warned = new Set<string>();

/** Switches to explicit mode and activates the given features. */
export function registerFeatures(...features: readonly TreeFeature[]): void {
  registered ??= new Set();
  for (const f of features) registered.add(f.name);
}

/** Back to the default: every feature on, warnings forgotten. */
export function resetFeatures(): void {
  registered = null;
  warned.clear();
}

export function treeFeatureEnabled(name: string): boolean {
  return registered === null || registered.has(name);
}

export function treeRegisteredFeatures(): string[] {
  return registered === null
    ? TREE_FEATURES.map((f) => f.name)
    : [...registered];
}

/**
 * Clears the options of unregistered features on `target` and warns once per
 * option. Returns the names of the options that were ignored.
 */
export function treeApplyFeatureGate(target: object): string[] {
  if (registered === null) return [];
  const ignored: string[] = [];
  const bag = target as Record<string, unknown>;
  for (const feature of TREE_FEATURES) {
    if (registered.has(feature.name)) continue;
    for (const key of feature.options) {
      if (bag[key] === undefined || bag[key] === null || bag[key] === false)
        continue;
      ignored.push(key);
      if (!warned.has(key)) {
        warned.add(key);
        devWarn(
          'war-tree-grid',
          `option "${key}" needs the ${feature.name} feature: call registerFeatures(${feature.name[0]!.toUpperCase()}${feature.name.slice(1)}Feature) once at startup`,
          true,
        );
      }
      bag[key] = undefined;
    }
  }
  return ignored;
}
