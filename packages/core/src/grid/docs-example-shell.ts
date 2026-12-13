export interface GridDocsExample {
  readonly id: string;
  readonly config: Record<string, unknown>;
  readonly apiRefs: readonly string[];
  readonly expectedBehavior: string;
  readonly renderSource: (config: Record<string, unknown>) => string;
}

/** Docs example shell: config changes regenerate the source and notify listeners together. */
export function createGridDocsExampleShell(example: GridDocsExample) {
  let config = { ...example.config };
  const listeners = new Set<
    (state: { config: Record<string, unknown>; source: string }) => void
  >();
  const snapshot = () => ({
    config: { ...config },
    source: example.renderSource(config),
  });
  return {
    get state() {
      return snapshot();
    },
    apiRefs: example.apiRefs,
    expectedBehavior: example.expectedBehavior,
    onConfigChange(
      fn: (state: { config: Record<string, unknown>; source: string }) => void,
    ) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    setConfig(patch: Record<string, unknown>) {
      config = { ...config, ...patch };
      const s = snapshot();
      listeners.forEach((l) => l(s));
    },
  };
}
