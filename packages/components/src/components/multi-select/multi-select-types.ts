/** State handed to a group header template. */
export interface MultiSelectGroupHeaderContext {
  key: string;
  label: string;
  count: number;
  total: number;
  selected: number;
  collapsed: boolean;
}

/** State handed to an option template. */
export interface MultiSelectOptionContext {
  option: unknown;
  label: string;
  selected: boolean;
  active: boolean;
  disabled: boolean;
  index: number;
  query: string;
}
