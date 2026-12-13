export interface RowLocation {
  readonly page: number;
  readonly index: number;
}

export type NavigateResult =
  | {
      readonly status: 'ok';
      readonly key: string;
      readonly location: RowLocation;
    }
  | {
      readonly status: 'not-found' | 'filtered' | 'unsupported' | 'superseded';
      readonly key: string;
    };

export interface KeyedNavigationOptions {
  /** Resolves a stable key through the active data model. null = not in the model. */
  resolve(
    key: string,
  ): Promise<RowLocation | 'filtered' | null> | RowLocation | 'filtered' | null;
  /** Called with the loaded page and row to scroll into view. */
  reveal(location: RowLocation): void | Promise<void>;
  readonly supportsLookup?: boolean;
  readonly autoNavigateToFocusedRow?: boolean;
}

export interface KeyedNavigation {
  navigateToRow(key: string): Promise<NavigateResult>;
  /** Focused key reported by the host. Navigates when auto navigation is on. */
  /** Resolves a key without loading when the data model answers synchronously. */
  resolveRowLocation(key: string): NavigateResult;
  setFocusedKey(key: string | null): Promise<NavigateResult | undefined>;
  readonly focusedKey: () => string | null;
}

export function createKeyedNavigation(
  options: KeyedNavigationOptions,
): KeyedNavigation {
  let focused: string | null = null;
  let latest = 0;
  const navigateToRow = async (key: string): Promise<NavigateResult> => {
    if (options.supportsLookup === false) return { status: 'unsupported', key };
    const ticket = ++latest;
    const location = await options.resolve(key);
    if (ticket !== latest) return { status: 'superseded', key };
    if (location === null) return { status: 'not-found', key };
    if (location === 'filtered') return { status: 'filtered', key };
    await options.reveal(location);
    if (ticket !== latest) return { status: 'superseded', key };
    focused = key;
    return { status: 'ok', key, location };
  };
  return {
    navigateToRow,
    resolveRowLocation(key) {
      if (options.supportsLookup === false)
        return { status: 'unsupported', key };
      const location = options.resolve(key);
      if (location instanceof Promise) return { status: 'unsupported', key };
      if (location === null) return { status: 'not-found', key };
      if (location === 'filtered') return { status: 'filtered', key };
      return { status: 'ok', key, location };
    },
    focusedKey: () => focused,
    async setFocusedKey(key) {
      if (key === null) {
        focused = null;
        return undefined;
      }
      if (!options.autoNavigateToFocusedRow) {
        focused = key;
        return undefined;
      }
      return navigateToRow(key);
    },
  };
}
