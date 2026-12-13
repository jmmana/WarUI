export const gridKitFeatures = [
  'menus',
  'editors',
  'toolbar',
  'pager',
] as const;
export type GridKitFeature = (typeof gridKitFeatures)[number];

export interface GridUiKit {
  readonly library: string;
  readonly provides: Partial<Record<GridKitFeature, string>>;
  readonly theming: 'library';
}

const gridKits = new Map<string, GridUiKit>();

export function gridRegisterKit(kit: GridUiKit): void {
  gridKits.set(kit.library, kit);
}

/** Features a kit is still missing; every kit must provide menus, editors, toolbar items and pager. */
export function gridKitMissingFeatures(library: string): GridKitFeature[] {
  const kit = gridKits.get(library);
  return gridKitFeatures.filter((f) => !kit?.provides[f]);
}

export function gridKitRenderer(
  library: string,
  feature: GridKitFeature,
): string | undefined {
  return gridKits.get(library)?.provides[feature];
}

export function gridKitPackageName(library: string): string {
  return `@warui/grid-kit-${library}`;
}
