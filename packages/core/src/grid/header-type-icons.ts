const ICONS: Readonly<Record<string, string>> = {
  string: 'text',
  number: 'hash',
  boolean: 'check',
  date: 'calendar',
  bigint: 'hash',
  color: 'palette',
  percent: 'percent',
};

/** Resolves the header type indicator, with overrides and an accessible label. */
export function getGridColumnTypeIndicator(
  type: string,
  overrides: Readonly<Record<string, string>> = {},
  show = true,
) {
  if (!show) return undefined;
  return {
    icon: overrides[type] ?? ICONS[type] ?? 'circle',
    label: `${type.charAt(0).toUpperCase()}${type.slice(1)} column`,
  };
}
