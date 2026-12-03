export type GridCapability =
  | 'core'
  | 'row-model'
  | 'lifecycle'
  | 'history'
  | 'validation'
  | 'selection'
  | 'export';

export type CapabilityProvider =
  | { readonly capability: 'history'; undo: () => void }
  | { readonly capability: 'validation' | 'selection' };

export class CapabilityMissingError extends Error {
  override name = 'CapabilityMissingError';

  constructor(readonly capability: GridCapability) {
    super(
      `The "${capability}" capability is unavailable. Install the WarGrid ${capability} plugin.`,
    );
  }
}

/** @internal */
export function createGridCapabilities() {
  const builtIn: readonly GridCapability[] = [
    'core',
    'row-model',
    'lifecycle',
    'export',
  ];
  const providers = new Map<GridCapability, Set<CapabilityProvider>>();

  return {
    list: (): readonly GridCapability[] =>
      Object.freeze([...builtIn, ...providers.keys()]),
    has: (capability: GridCapability) =>
      builtIn.includes(capability) || providers.has(capability),
    provide(provider: CapabilityProvider): () => void {
      const capability = provider.capability;
      let group = providers.get(capability);
      if (!group) {
        group = new Set();
        providers.set(capability, group);
      }
      const registration = { ...provider };
      group.add(registration);
      return () => {
        group.delete(registration);
        if (!group.size && providers.get(capability) === group)
          providers.delete(capability);
      };
    },
    undo(): void {
      const group = providers.get('history');
      const provider = group && [...group].at(-1);
      if (provider?.capability !== 'history')
        throw new CapabilityMissingError('history');
      provider.undo();
    },
    clear: () => providers.clear(),
  };
}
