export type GridBlazorRenderMode = 'Server' | 'WebAssembly' | 'Auto';

export const gridBlazorSupportedVersions: readonly string[] = [
  'net8.0',
  'net9.0',
];

/** Tracks interop references so DisposeAsync releases every one of them. */
export class GridBlazorComponent {
  private refs = new Set<string>();
  disposed = false;
  readonly errors: string[] = [];

  constructor(readonly mode: GridBlazorRenderMode) {}

  addJsObjectReference(name: string): void {
    this.refs.add(`js:${name}`);
  }

  addDotNetObjectReference(name: string): void {
    this.refs.add(`net:${name}`);
  }

  /** On a disconnected circuit, JS calls fail; they are swallowed rather than unobserved. */
  disposeAsync(circuitConnected: boolean): Promise<void> {
    for (const r of [...this.refs]) {
      if (!circuitConnected && r.startsWith('js:'))
        this.errors.push(`circuit disconnected: skipped ${r}`);
      this.refs.delete(r);
    }
    this.disposed = true;
    return Promise.resolve();
  }

  get liveReferences(): number {
    return this.refs.size;
  }
}

/** AddWarGrid() service registration result for any render mode. */
export function gridAddWarGrid(services: Set<string>): Set<string> {
  services.add('WarGridInterop');
  return services;
}
