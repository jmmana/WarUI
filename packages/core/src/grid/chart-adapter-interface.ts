export const gridChartModelVersion = 1;

export interface GridChartSeries {
  readonly name: string;
  readonly values: readonly (number | null)[];
  readonly format?: string;
}

/** Documented, versioned plain JSON chart model. */
export interface GridChartModel {
  readonly version: typeof gridChartModelVersion;
  readonly type: string;
  readonly categories: readonly string[];
  readonly series: readonly GridChartSeries[];
  readonly axisTitles: { readonly x?: string; readonly y?: string };
}

export interface GridChartAdapter {
  readonly supportedTypes: readonly string[];
  create(container: string, model: GridChartModel): void;
  update(model: GridChartModel): void;
  destroy(): void;
}

const gridChartAdapters = new Map<string, GridChartAdapter>();

export function gridRegisterChartAdapter(
  name: string,
  adapter: GridChartAdapter,
): void {
  gridChartAdapters.set(name, adapter);
}

/** Hosts a chart: adapter errors are caught and reported via onChartError; destroy is called on close. */
export class GridChartHost {
  readonly errors: string[] = [];
  private adapter: GridChartAdapter | undefined;

  constructor(
    private readonly onChartError: (message: string) => void = () => undefined,
  ) {}

  open(adapterName: string, container: string, model: GridChartModel): boolean {
    const adapter = gridChartAdapters.get(adapterName);
    if (!adapter) return this.fail(`No chart adapter "${adapterName}"`);
    if (!adapter.supportedTypes.includes(model.type))
      return this.fail(`Adapter does not support type "${model.type}"`);
    try {
      adapter.create(container, model);
      this.adapter = adapter;
      return true;
    } catch (e) {
      return this.fail(e instanceof Error ? e.message : 'Chart adapter failed');
    }
  }

  update(model: GridChartModel): void {
    try {
      this.adapter?.update(model);
    } catch (e) {
      this.fail(e instanceof Error ? e.message : 'Chart adapter failed');
    }
  }

  /** Called when the chart closes or the grid is disposed. */
  close(): void {
    this.adapter?.destroy();
    this.adapter = undefined;
  }

  private fail(message: string): false {
    this.errors.push(message);
    this.onChartError(message);
    return false;
  }
}
