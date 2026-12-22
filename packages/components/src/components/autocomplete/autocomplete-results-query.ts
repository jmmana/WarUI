import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { autoCompleteFeature } from './autocomplete-features.js';
import type { AutocompleteHost } from './autocomplete-host.js';

/** Splits the raw query into its scope prefix and normalized text. */
export function parseResultsQuery(host: AutocompleteHost) {
  const rawQuery = host.typed ? host.model.inputValue : '';
  host.matchRanges.clear();
    const parsed = host.scopePrefixes
      ? autoCompleteFeature('scope').autoCompleteParseScope(
          rawQuery,
          host.scopePrefixes,
          host.stripPrefixFromQuery,
        )
      : { scope: undefined, query: rawQuery };
    const query = host.normalizeDigits
      ? parsed.query
          .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x660))
          .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
          .replace(/[\uff10-\uff19]/g, (d) => String(d.charCodeAt(0) - 0xff10))
      : parsed.query;
  return { scope: parsed.scope, query };
}

/** Adds options whose alias field matches the query. */
export function computeAddAliasMatches(
  host: AutocompleteHost,
  flatIn: readonly OptionItem<unknown>[],
  query: string,
): readonly OptionItem<unknown>[] {
  let flat = flatIn;
  if (host.searchAliasesField && query.trim()) {
      const field = host.searchAliasesField;
      const needle = query.trim().toLowerCase();
      const have = new Set(flat);
      const extra = host.optionModel.options.filter((o) => {
        if (have.has(o)) return false;
        const raw = (o.item as Record<string, unknown> | null)?.[field];
        return (
          Array.isArray(raw) &&
          raw.some(
            (a) => typeof a === 'string' && a.toLowerCase().includes(needle),
          )
        );
      });
      if (extra.length > 0) {
        const all = host.optionModel.options;
        const keep = new Set([...flat, ...extra]);
        flat = all.filter((o) => keep.has(o));
      }
    }
  return flat;
}

/** Applies the group model; returns the rows in group order. */
export function applyResultsGrouping(
  host: AutocompleteHost,
  flat: readonly OptionItem<unknown>[],
  query: string,
): readonly OptionItem<unknown>[] {
    if (
      !host.groupBy ||
      (Array.isArray(host.groupBy) && host.groupBy.length === 0) ||
      !host.groupingReady()
    ) {
      host.groupModel = undefined;
      host.groupRows = undefined;
      return flat;
    }
    host.groupModel ??= new (autoCompleteFeature('groups').GroupModel)<unknown>(
      {
        ...autoCompleteFeature('groups').getGroupConfig(host),
        ...(host.persistGroupState ? { storage: autoCompleteFeature('groups').getGroupStorage(host) } : {}),
        ...(host.collapsedGroups
          ? {
              initialCollapsed:
                host.collapsedGroups === 'all' ? 'all' : host.collapsedGroups,
            }
          : {}),
      },
    );
    host.groupModel.update(autoCompleteFeature('groups').getGroupConfig(host));
    host.groupRows = host.groupModel.setItems(flat, query);
    return host.groupModel.options;
}
