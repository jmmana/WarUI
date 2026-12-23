import type { HistoryConfig } from '@warlockcode/warui-core/listbox/history-store';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';

export interface AutoCompleteAdornmentContext {
  open: boolean;
  loading: boolean;
  value: string;
  disabled: boolean;
}

/** Custom matcher: return true to keep the option for the typed text. */
/** Recent-search history options of the core history store, named for the generated wrappers. */
export type WarAutocompleteHistoryConfig = HistoryConfig;

export type WarAutocompleteFilterFn = (
  option: OptionItem<unknown>,
  query: string,
) => boolean;

