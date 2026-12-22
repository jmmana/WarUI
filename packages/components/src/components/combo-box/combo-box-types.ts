import type { AsyncSourceOptions } from '@warlockcode/warui-core/listbox/async-source';

/** How the typed text is matched against option labels. */
export type WarComboBoxFilterMode =
  'contains' | 'startsWith' | 'wordStart' | 'fuzzy' | 'none';

/** Custom filter: return `true` to keep the option. */
export type WarComboBoxPredicate = (option: unknown, query: string) => boolean;

/** Options of the async source behind `dataSource`. */
export type WarComboBoxSourceOptions = Partial<AsyncSourceOptions<unknown>>;

/** What an option template knows about its row. */
export interface WarComboBoxRow {
  label: string;
  selected: boolean;
  active: boolean;
  query: string;
}

/** One column of a table-style list. */
export interface WarComboBoxColumn {
  field: string;
  header: string;
  width?: string;
  /** The cell is an action; Enter on it emits `war-cell-activate` instead of selecting. */
  action?: boolean;
}
