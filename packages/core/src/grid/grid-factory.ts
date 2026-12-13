export interface WarGridFactoryConfig {
  readonly defaults?: Record<string, unknown>;
  readonly cellRenderers?: Record<string, string>;
}

/** App-wide factory: shared defaults and renderer registry merged into every created grid. */
export function createGridFactory(config: WarGridFactoryConfig) {
  const renderers = new Map(Object.entries(config.cellRenderers ?? {}));
  return {
    createGrid(options: Record<string, unknown> = {}) {
      return {
        ...config.defaults,
        ...options,
        cellRenderers: Object.fromEntries(renderers),
      };
    },
    registerCellRenderer(name: string, impl: string) {
      renderers.set(name, impl);
    },
  };
}
