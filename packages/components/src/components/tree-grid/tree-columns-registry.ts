import type { TreeColumnType } from './tree-columns-types.js';

export const BUILT_IN: Record<string, TreeColumnType> = {
  text: {},
  number: { align: 'end' },
  currency: { align: 'end' },
  date: {},
  boolean: { align: 'center' },
};

export const registry = new Map<string, TreeColumnType>(Object.entries(BUILT_IN));


/** Registers a column type. A duplicate name only replaces with `override`. */
export function registerTreeColumnType(
  name: string,
  type: TreeColumnType,
  options: { override?: boolean; warn?: (m: string) => void } = {},
): boolean {
  if (registry.has(name) && !options.override) {
    options.warn?.(
      `column type "${name}" is already registered; pass override: true to replace it.`,
    );
    return false;
  }
  registry.set(name, type);
  return true;
}

export function resetTreeColumnTypes(): void {
  registry.clear();
  for (const [k, v] of Object.entries(BUILT_IN)) registry.set(k, v);
}


export interface TreeDensity {
  readonly rowHeight: number;
  readonly cellPadding: number;
  readonly target: number;
}

const DENSITIES = new Map<string, TreeDensity>([
  ['compact', { rowHeight: 28, cellPadding: 4, target: 24 }],
  ['standard', { rowHeight: 36, cellPadding: 8, target: 32 }],
  ['comfortable', { rowHeight: 48, cellPadding: 12, target: 44 }],
]);

export const treeDensityPresets = (): Record<string, TreeDensity> =>
  Object.fromEntries(DENSITIES);

export function registerTreeDensity(name: string, density: TreeDensity): void {
  DENSITIES.set(name, density);
}

export const treeDensity = (
  name: string | undefined,
): TreeDensity | undefined => (name ? DENSITIES.get(name) : undefined);
