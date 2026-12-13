/** Rewrites AngularJS-style {{ expr }} template interpolation (with custom symbols) into WarGrid renderer expressions. */
export function migrateGridInterpolation(
  template: string,
  symbols: { start: string; end: string } = { start: '{{', end: '}}' },
): { template: string; replaced: number } {
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let replaced = 0;
  const out = template.replace(
    new RegExp(`${esc(symbols.start)}\\s*(.+?)\\s*${esc(symbols.end)}`, 'g'),
    (_m, expr: string) => {
      replaced++;
      const mapped = expr
        .replace(/\bCOL_FIELD\b/g, 'value')
        .replace(/\bgrid\.appScope\./g, 'context.')
        .replace(/\brow\.entity\./g, 'row.');
      return '${' + mapped + '}';
    },
  );
  return { template: out, replaced };
}
