/** Most history entries kept. */
export const HISTORY_LIMIT = 50;
export const GAPS: Record<string, string> = {
  xs: 'var(--war-space-2xs, 0.25rem)',
  sm: 'var(--war-space-xs, 0.5rem)',
  md: 'var(--war-space-sm, 0.75rem)',
  lg: 'var(--war-space-md, 1rem)',
};
export const defaultTrue = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};
