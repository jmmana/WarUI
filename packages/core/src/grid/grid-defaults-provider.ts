export interface GridDefaults {
  readonly renderers?: Readonly<Record<string, string>>;
  readonly [key: string]: unknown;
}

let gridGlobalDefaults: GridDefaults = {};

export function gridSetDefaults(defaults: GridDefaults): void {
  gridGlobalDefaults = {
    ...gridGlobalDefaults,
    ...defaults,
    renderers: { ...gridGlobalDefaults.renderers, ...defaults.renderers },
  };
}

export function gridResetDefaults(): void {
  gridGlobalDefaults = {};
}

/** Nested providers merge; the nearer provider wins per renderer. */
export function gridMergeProviders(
  chain: readonly GridDefaults[],
): GridDefaults {
  return chain.reduce<GridDefaults>(
    (acc, p) => ({
      ...acc,
      ...p,
      renderers: { ...acc.renderers, ...p.renderers },
    }),
    { ...gridGlobalDefaults },
  );
}

/** Grid-level settings override provider defaults. */
export function gridResolveRenderer(
  type: string,
  gridRenderers: Readonly<Record<string, string>> | undefined,
  providers: readonly GridDefaults[],
): string | undefined {
  return (
    gridRenderers?.[type] ?? gridMergeProviders(providers).renderers?.[type]
  );
}
