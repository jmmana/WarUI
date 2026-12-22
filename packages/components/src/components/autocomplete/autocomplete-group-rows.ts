import { GroupModel } from '@warlockcode/warui-core/listbox/group-model';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { getGroupConfig, getGroupStorage } from './autocomplete-group-config.js';
import type { AutocompleteHost } from './autocomplete-host.js';

/** Puts the matches in their groups; returns them in group order. */
export function applyGroupRows(
  host: AutocompleteHost,
  flat: readonly OptionItem<unknown>[],
  query: string,
): readonly OptionItem<unknown>[] {
    host.groupModel ??= new GroupModel<unknown>(
      {
        ...getGroupConfig(host),
        ...(host.persistGroupState ? { storage: getGroupStorage(host) } : {}),
        ...(host.collapsedGroups
          ? {
              initialCollapsed:
                host.collapsedGroups === 'all' ? 'all' : host.collapsedGroups,
            }
          : {}),
      },
    );
    host.groupModel.update(getGroupConfig(host));
    host.groupRows = host.groupModel.setItems(flat, query);
    return host.groupModel.options;
}
