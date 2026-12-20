

/**
 * Distribution layer of the transfer list: a framework-agnostic core with SSR,
 * adapter bindings and the audits that guard packaging (all pure functions).
 */
export type TransferCoreKey = string | number;

export interface TransferItem<TItem = Record<string, unknown>> {
  item: TItem;
  key: TransferCoreKey;
  label: string;
}

/** Property names of TItem whose values are string or number. */
export type TransferRowKey<TItem> =
  | {
      [K in keyof TItem]: TItem[K] extends string | number ? K : never;
    }[keyof TItem]
  | ((item: TItem) => TransferCoreKey);

export interface TransferCoreOptions<TItem> {
  dataSource: readonly TItem[];
  targetKeys?: readonly TransferCoreKey[];
  rowKey?: TransferRowKey<TItem>;
  labelKey?: keyof TItem;
  idPrefix?: string;
  renderItem?: (item: TItem) => string;
  onValueChange?: (
    keys: TransferCoreKey[],
    direction: 'right' | 'left',
    moved: TransferCoreKey[],
  ) => void;
  onSelectChange?: (
    source: TransferCoreKey[],
    target: TransferCoreKey[],
  ) => void;
  onHydrated?: () => void;
  dev?: boolean;
}

export interface TransferCoreState {
  targetKeys: TransferCoreKey[];
  selected: { source: TransferCoreKey[]; target: TransferCoreKey[] };
}

export interface TransferCoreModule {
  name: string;
  setup?(core: TransferCore<never>): void;
}

export interface TransferCore<TItem> {
  mount(element: Element): void;
  destroy(): void;
  setOptions(next: Partial<TransferCoreOptions<TItem>>): void;
  getState(): TransferCoreState;
  subscribe(fn: (state: TransferCoreState) => void): () => void;
  registerModule(module: TransferCoreModule): void;
  hasModule(name: string): boolean;
  moveSelected(from: 'source' | 'target'): void;
  toggle(side: 'source' | 'target', key: TransferCoreKey): void;
  setTargetKeys(keys: readonly TransferCoreKey[]): void;
  readonly mounted: boolean;
}

export interface TransferPackageJson {
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
  sideEffects?: boolean | string[];
  license?: string;
  exports?: Record<string, string | Record<string, string>>;
}

export type TransferApiReport = Record<string, string>;

export interface TransferDeprecation {
  name: string;
  since: string;
  removeIn: string;
  replacement?: string;
}
