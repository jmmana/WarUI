import type { WarPivotGridFramework } from './pivot-dev-events.js';

/** Code for the current configuration in the chosen framework. */
export function createConfigCode(
  props: Record<string, unknown>,
  framework: WarPivotGridFramework = 'web-component',
): string {
  const json = JSON.stringify(props, null, 2);
  switch (framework) {
    case 'react':
      return `<WarPivotGrid {...(${json})} />`;
    case 'vue':
      return `<war-pivot-grid v-bind="${json.replace(/"/g, "'")}" />`;
    case 'angular':
      return `<war-pivot-grid [rows]="${JSON.stringify(props['rows'] ?? []).replace(/"/g, "'")}"></war-pivot-grid>`;
    case 'svelte':
      return `<war-pivot-grid use:pivotGridAction={${json}} />`;
    default:
      return `const grid = document.createElement('war-pivot-grid');\nObject.assign(grid, ${json});\ndocument.body.append(grid);`;
  }
}


const AGGREGATE_NAMES: Record<string, string> = {
  Sum: 'sum',
  Count: 'count',
  Average: 'avg',
  'Integer Sum': 'sum',
  Min: 'min',
  Max: 'max',
};

/** Field name of a legacy field entry. */
function getLegacyName(x: unknown): string {
  return typeof x === 'string'
    ? x
    : String(
        (x as { uniqueName?: string; name?: string })?.uniqueName ??
          (x as { name?: string })?.name ??
          '',
      );
}

/** Converts the legacy value entries, noting aggregators without an equivalent. */
function parseLegacyValues(
  legacy: Record<string, unknown>,
  notes: string[],
) {
  const vals = (legacy['vals'] ??
    legacy['measures'] ??
    legacy['values'] ??
    []) as unknown[];
  const aggName = (legacy['aggregatorName'] ?? '') as string;
  return vals.map((v) => {
    const o =
      typeof v === 'string'
        ? { field: v, agg: aggName }
        : (v as Record<string, string>);
    const raw = o['aggregation'] ?? o['agg'] ?? o['aggregator'] ?? 'Sum';
    const agg = AGGREGATE_NAMES[raw] ?? raw.toLowerCase();
    if (
      !AGGREGATE_NAMES[raw] &&
      !['sum', 'count', 'avg', 'min', 'max'].includes(agg)
    )
      notes.push(
        `Aggregator "${raw}" has no direct equivalent; kept as "${agg}".`,
      );
    return {
      field: o['field'] ?? o['uniqueName'] ?? getLegacyName(v),
      aggregate: agg,
    };
  });
}

/** Converts a legacy pivot configuration to the grid config. */
export function parseLegacyConfig(
  legacy: Record<string, unknown>,
  from: 'pivottable' | 'flexmonster' | 'generic' = 'generic',
): { config: Record<string, unknown>; notes: string[] } {
  const notes: string[] = [];
  const cfg: Record<string, unknown> = {};
  const rows = (legacy['rows'] ?? legacy['rowFields'] ?? []) as unknown[];
  const cols = (legacy['cols'] ??
    legacy['columns'] ??
    legacy['colFields'] ??
    []) as unknown[];
  cfg['rows'] = rows.map(getLegacyName).filter(Boolean);
  cfg['columns'] = cols.map(getLegacyName).filter(Boolean);
  cfg['values'] = parseLegacyValues(legacy, notes);
  if (legacy['inclusions'] || legacy['exclusions'])
    notes.push('Filters are not converted; recreate them with filters.');
  notes.push(`Converted from ${from}.`);
  return { config: cfg, notes };
}
