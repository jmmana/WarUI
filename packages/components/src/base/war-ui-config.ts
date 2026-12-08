/** Values shared by every WarUI component that supports localization. */
export interface WarUIConfigValues {
  /** BCP 47 tag used when a component has no explicit `locale` (wins over the `lang` of an ancestor). */
  locale?: string;
  /** Default for components with a `respectReducedMotion` option that is not set locally. */
  respectReducedMotion?: boolean;
  /** Default `density` for components that support it and have none set locally. */
  density?: 'compact' | 'comfortable' | 'spacious';
  /** Defaults of `war-bottom-sheet` instances that do not set the property. */
  bottomSheet?: {
    variant?: 'default' | 'floating' | 'glass' | 'flush';
    radius?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
    backdrop?: 'dim' | 'blur' | 'transparent' | 'none';
  };
  /** Defaults of `war-gauge` instances that do not set the property. */
  gauge?: {
    size?: 'sm' | 'md' | 'lg' | 'xl';
    theme?: 'light' | 'dark';
  };
  /** Defaults of `war-scroll-area` instances that do not set the property. */
  scrollArea?: {
    variant?: 'overlay' | 'classic' | 'minimal' | 'hidden';
    size?: 'sm' | 'md' | 'lg';
    scrollbarVisibility?: 'auto' | 'always' | 'hover' | 'scroll' | 'never';
    scrollShadows?: 'auto' | 'shadow' | 'fade' | 'none';
  };
  /** Flat string overrides, keyed by the message keys of each component. */
  i18n?: Readonly<Record<string, string | undefined>>;
}

let current: Readonly<WarUIConfigValues> = {};
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of [...listeners]) listener();
}

/** Global, in-memory configuration. It never reads storage and makes no network call. */
export const WarUIConfig = {
  /** The current values. */
  get(): Readonly<WarUIConfigValues> {
    return current;
  },
  /** Merges `values` into the configuration and updates the mounted components. */
  set(values: WarUIConfigValues): void {
    current = { ...current, ...values };
    notify();
  },
  /** Removes every value. */
  reset(): void {
    current = {};
    notify();
  },
  /** Calls `listener` after every change; returns the function that stops it. */
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
