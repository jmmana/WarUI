export interface GridLayerBuildOptions {
  readonly layer?: string;
}

/** Wraps all grid styles in the named layer for the layered build. */
export function gridBuildLayeredStylesheet(
  sheets: readonly string[],
  opts: GridLayerBuildOptions = {},
): string {
  const layer = opts.layer ?? 'warui.grid';
  return `@layer ${layer} {\n${sheets.join('\n')}\n}\n`;
}

/** Whether every rule of the layered build lives inside the layer. */
export function gridAllInLayer(css: string, layer = 'warui.grid'): boolean {
  const open = `@layer ${layer} {`;
  return css.trimStart().startsWith(open) && css.trimEnd().endsWith('}');
}

/** Layer order statement so apps can place the grid layer below their own. */
export function gridLayerOrder(layers: readonly string[]): string {
  return `@layer ${layers.join(', ')};`;
}
