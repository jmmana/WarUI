export interface GridChartTypeDefinition {
  readonly requires: readonly string[];
  readonly render: (
    data: Readonly<Record<string, readonly number[]>>,
  ) => string;
}

const gridChartTypes = new Map<string, GridChartTypeDefinition>();

/** Extra chart types register on demand so unused ones add nothing to the bundle. */
export function gridRegisterChartType(
  name: string,
  definition: GridChartTypeDefinition,
): void {
  gridChartTypes.set(name, definition);
}

export function gridRegisteredChartTypes(): string[] {
  return [...gridChartTypes.keys()];
}

/** Renders from the documented data shape; unsupported shapes return a message instead of throwing. */
export function gridRenderChartType(
  name: string,
  data: Readonly<Record<string, readonly number[]>>,
): { output?: string; message?: string } {
  const def = gridChartTypes.get(name);
  if (!def) return { message: `Chart type "${name}" is not registered` };
  const missing = def.requires.filter((k) => !(k in data));
  if (missing.length) return { message: `${name} needs ${missing.join(', ')}` };
  return { output: def.render(data) };
}
