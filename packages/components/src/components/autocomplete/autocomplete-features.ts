/**
 * Static registry of the optional parts of WarAutocomplete. Each feature lives in its own
 * `autocomplete-feature-*.ts` module that registers itself when imported. The component
 * looks a feature up only when you use it, so a build that never imports the module does
 * not carry its code. The `@warlockcode/warui/autocomplete` entry and the package barrel
 * import every feature.
 */
import type * as core from '@warlockcode/warui-core';
import { devWarn } from '../../base/dev-warn.js';
import type * as asyncOptions from './autocomplete-async-options.js';
import type * as cleanPaste from './autocomplete-clean-paste.js';
import type * as groupRows from './autocomplete-group-rows.js';
import type * as multiModel from './autocomplete-multi-model.js';
import type * as renderSource from './autocomplete-render-source.js';
import type * as devtools from './autocomplete-devtools.js';
import type * as scope from './autocomplete-scope.js';
import type * as security from './autocomplete-security.js';
import type * as theme from './autocomplete-theme.js';
import type * as tree from './autocomplete-tree.js';
import type * as sheet from './autocomplete-feature-sheet.js';
import type * as sections from './autocomplete-feature-sections.js';
import type * as treeview from './autocomplete-feature-treeview.js';
import type * as lists from './autocomplete-feature-lists.js';
import type * as groups from './autocomplete-group-config.js';
import type * as multi from './autocomplete-multi-choose.js';
import type * as extras from './autocomplete-feature-extras.js';
import type * as validation from './autocomplete-feature-validation.js';
import type * as tags from './autocomplete-feature-tags.js';

/** Old names the feature modules still export; the registry holds the new ones. */
type Aliases2000 =
  | 'securityReport'
  | 'hydrate'
  | 'ensureSections'
  | 'pickSectionItem'
  | 'sheetOpened'
  | 'sheetClosed'
  | 'multiKeydown'
  | 'addTag'
  | 'finishEntry'
  | 'tokenize'
  | 'commitTokens'
  | 'confirmPastePreview'
  | 'cancelPastePreview'
  | 'tagEditable'
  | 'startTagEdit'
  | 'finishTagEdit'
  | 'errors'
  | 'revalidate';

export interface AutoCompleteFeatureMap {
  /** Server data sources: paging, retries, caching and adapters. */
  async: Pick<typeof core, 'AsyncSource' | 'adapterDataSource' | 'withHooks'> &
    Pick<typeof asyncOptions, 'computeMapGroups' | 'getAsyncOptions'> &
    Pick<typeof renderSource, 'renderSourceState'>;
  /** Recent searches, pinned items and the empty-query sections. */
  history: Pick<
    typeof core,
    'HistoryStore' | 'SectionComposer' | 'recentsProvider'
  >;
  /** Group headers, group counts and collapsing. */
  groups: Pick<typeof core, 'GroupModel'> &
    Pick<typeof groups, 'getGroupConfig' | 'getGroupStorage'> &
    Pick<typeof groupRows, 'applyGroupRows'>;
  /** Multiple selection (tags). */
  multi: Pick<typeof core, 'MultiValueModel'> &
    Pick<typeof multi, 'renderSelectAll' | 'applyMultiChoose'> &
    typeof multiModel;
  /** Windowing of long lists. */
  virtual: Pick<typeof core, 'VirtualAxis'>;
  devtools: typeof devtools;
  scope: typeof scope;
  /** Paste sanitising, PII detection and the security report. */
  security: Pick<
    typeof security,
    | 'getAutoCompleteDetectPii'
    | 'getAutoCompleteSanitizePaste'
    | 'getAutoCompleteSecurityReport'
  > &
    Pick<typeof cleanPaste, 'computeCleanPaste'>;
  theme: typeof theme;
  tree: typeof tree;
  /** Tag chips, paste preview, token entry and inline editing of multi mode. */
  tags: Omit<typeof tags, Aliases2000>;
  sheet: Omit<typeof sheet, Aliases2000>;
  sections: Omit<typeof sections, Aliases2000>;
  treeview: typeof treeview;
  lists: typeof lists;
  extras: Omit<typeof extras, Aliases2000>;
  validation: Omit<typeof validation, Aliases2000>;
}

const registry: Partial<AutoCompleteFeatureMap> = {};

/** Called by a feature module when it is imported. */
export function registerAutoCompleteFeature<
  K extends keyof AutoCompleteFeatureMap,
>(name: K, implementation: AutoCompleteFeatureMap[K]): void {
  registry[name] = implementation;
}

/** Whether the feature module has been imported. */
export function hasAutoCompleteFeature(
  name: keyof AutoCompleteFeatureMap,
): boolean {
  return registry[name] !== undefined;
}

/** The feature implementation; throws a clear error when its module was not imported. */
export function autoCompleteFeature<K extends keyof AutoCompleteFeatureMap>(
  name: K,
): AutoCompleteFeatureMap[K] {
  const found = registry[name];
  if (!found)
    throw new Error(
      `WarAutocomplete: the "${name}" feature is not loaded. Import '@warlockcode/warui/autocomplete' or './autocomplete-feature-${name}.js'.`,
    );
  return found;
}

/** The implementation of an optional feature, or `undefined` with a dev-only warning. */
export function getOptionalAutoCompleteFeature<
  K extends keyof AutoCompleteFeatureMap,
>(name: K): AutoCompleteFeatureMap[K] | undefined {
  try {
    return autoCompleteFeature(name);
  } catch (error) {
    devWarn('war-autocomplete', (error as Error).message);
    return undefined;
  }
}
