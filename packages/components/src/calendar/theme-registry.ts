/** Theme names the `theme` option accepts, with the tokens of the registered ones. */
export const CALENDAR_THEMES = new Map<string, Readonly<Record<string, string>>>(
  ['auto', 'light', 'dark', 'high-contrast'].map((name) => [name, {}]),
);

/** Makes `name` valid for the `theme` option. Built-in names cannot be replaced. */
export function createCalendarTheme(name: string, tokens: Readonly<Record<string, string>>): boolean {
  if (['auto', 'light', 'dark', 'high-contrast'].includes(name) || !/^[\w-]+$/.test(name)) return false;
  CALENDAR_THEMES.set(name, { ...tokens });
  return true;
}
