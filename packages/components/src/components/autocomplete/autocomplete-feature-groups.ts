import { GroupModel, type GroupModelConfig } from '@warlockcode/warui-core/listbox/group-model';
import { getNestedGroupKey } from './autocomplete-constants.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';
import type { AutocompleteHost } from './autocomplete-host.js';

/** Builds the group model options from the host properties. */
export function getGroupConfig(host: AutocompleteHost): GroupModelConfig<unknown> {
  return {
    groupBy: Array.isArray(host.groupBy)
      ? getNestedGroupKey(host.groupBy as readonly string[])
      : (host.groupBy as
          string | ((item: unknown) => string | null | undefined)),
    fallbackGroup: host.hideFallbackGroup ? false : host.fallbackGroupLabel,
    collapsible: host.collapsibleGroups,
    autoExpandOnMatch: host.expandOnMatch,
    showEmptyGroups: host.emptyGroupMode === 'show',
    ...(host.groupOrder ? { groupOrder: host.groupOrder } : {}),
    ...(host.groupItemSort ? { sortWithin: host.groupItemSort } : {}),
    ...(host.groupLabel ? { groupLabel: host.groupLabel } : {}),
    ...(host.knownGroups ? { knownGroups: host.knownGroups } : {}),
    ...(host.groupLimit ? { maxPerGroup: host.groupLimit } : {}),
  };
}

/** Builds the storage that keeps the collapsed groups. */
export function getGroupStorage(host: AutocompleteHost): import('@warlockcode/warui-core').CollapseStorage {
  return {
    load: () => {
      try {
        const raw = localStorage.getItem(host.stateKey);
        return raw ? (JSON.parse(raw) as string[]) : undefined;
      } catch {
        return undefined;
      }
    },
    save: (keys) => {
      try {
        localStorage.setItem(host.stateKey, JSON.stringify(keys));
      } catch {
        /* storage unavailable */
      }
    },
  };
}

registerAutoCompleteFeature('groups', { GroupModel, getGroupConfig, getGroupStorage });
