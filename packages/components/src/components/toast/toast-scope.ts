import {
  createToaster,
  type WarToasterConfig,
  type WarToasterStore,
  type WarToastOptions,
  type WarToastHandle,
} from './toast-store.js';

export type WarToastTarget = 'nearest' | 'parent' | 'root' | (string & {});

export interface WarToastScope {
  readonly id: string;
  readonly parent?: WarToastScope;
  readonly store: WarToasterStore;
  /** Resolve the store a toast should go to. */
  resolve(target?: WarToastTarget): WarToasterStore;
  show(
    message: string,
    options?: WarToastOptions & { target?: WarToastTarget },
  ): WarToastHandle;
  child(id: string, config?: Partial<WarToasterConfig>): WarToastScope;
}

export interface WarToastScopeOptions {
  id: string;
  parent?: WarToastScope;
  config?: Partial<WarToasterConfig>;
  /** Start from the parent's configuration (default true). */
  inheritDefaults?: boolean;
}

const configs = new WeakMap<WarToastScope, Partial<WarToasterConfig>>();

/**
 * Nested toaster scopes, the framework-neutral core of provider nesting.
 * `nearest` is the scope itself, `parent` its parent (or itself at the top),
 * `root` the outermost scope, anything else a scope id up the chain.
 */
export function createToasterScope(
  options: WarToastScopeOptions,
): WarToastScope {
  const inherited =
    options.inheritDefaults === false || !options.parent
      ? {}
      : (configs.get(options.parent) ?? {});
  const config = { ...inherited, ...options.config };
  const scope: WarToastScope = {
    id: options.id,
    parent: options.parent,
    store: createToaster({ id: options.id, ...config }),
    resolve(target = 'nearest') {
      if (target === 'nearest') return scope.store;
      if (target === 'parent') return (scope.parent ?? scope).store;
      let cursor: WarToastScope = scope;
      while (cursor.parent) cursor = cursor.parent;
      if (target === 'root') return cursor.store;
      for (
        let step: WarToastScope | undefined = scope;
        step;
        step = step.parent
      )
        if (step.id === target) return step.store;
      return scope.store;
    },
    show(message, showOptions = {}) {
      const { target, ...rest } = showOptions;
      return scope.resolve(target).show(message, rest);
    },
    child(id, childConfig) {
      return createToasterScope({ id, parent: scope, config: childConfig });
    },
  };
  configs.set(scope, config);
  return scope;
}
