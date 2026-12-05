import { GridConfigError, type GridApi } from './create-grid.js';

/**
 * A feature adds typed methods to a grid. It lives in its own module, so an
 * application that never imports it never bundles it.
 */
export interface GridFeature<
  Id extends string = string,
  Api extends object = object,
> {
  readonly id: Id;
  /** Ids of features that must be registered first. */
  readonly requires?: readonly string[];
  install<TRow extends object>(grid: GridApi<TRow>): Api;
  /** Called when the grid is disposed. */
  dispose?(): void;
}

type ApiOf<F> = F extends GridFeature<string, infer A> ? A : never;
type Intersect<U> = (U extends unknown ? (k: U) => void : never) extends (
  k: infer I,
) => void
  ? I
  : never;

/** The methods contributed by a tuple of features. */
export type FeatureApi<F extends readonly GridFeature[]> = [F[number]] extends [
  never,
]
  ? unknown
  : Intersect<ApiOf<F[number]>>;

/** Validates and freezes a feature definition. */
export function defineFeature<Id extends string, Api extends object>(
  feature: GridFeature<Id, Api>,
): GridFeature<Id, Api> {
  if (typeof feature?.id !== 'string' || !feature.id.trim())
    throw new GridConfigError('feature.id', 'expected a non-empty string');
  if (typeof feature.install !== 'function')
    throw new GridConfigError('feature.install', 'expected a function');
  if (feature.requires !== undefined && !Array.isArray(feature.requires))
    throw new GridConfigError('feature.requires', 'expected an array');
  return Object.freeze({ ...feature });
}

export interface FeatureHost {
  /** Installs features in dependency order and returns the contributed methods. */
  register(features: readonly GridFeature[]): object;
  getFeatureIds(): readonly string[];
  hasFeature(id: string): boolean;
  dispose(): void;
}

/** @internal */
export function createFeatureHost<TRow extends object>(
  grid: GridApi<TRow>,
  target: object,
): FeatureHost {
  const installed = new Map<string, GridFeature>();

  const register = (features: readonly GridFeature[]): object => {
    const pending = new Map<string, GridFeature>();
    for (const feature of features) {
      if (
        typeof feature?.id !== 'string' ||
        typeof feature.install !== 'function'
      )
        throw new GridConfigError('features', 'expected feature definitions');
      if (installed.has(feature.id) || pending.has(feature.id))
        throw new GridConfigError(
          'features',
          `duplicate feature id "${feature.id}"`,
        );
      pending.set(feature.id, feature);
    }
    for (const feature of pending.values()) {
      const missing = (feature.requires ?? []).filter(
        (id) => !installed.has(id) && !pending.has(id),
      );
      if (missing.length)
        throw new GridConfigError(
          'features',
          `feature "${feature.id}" requires missing feature(s): ${missing.join(', ')}`,
        );
    }
    const contributed: Record<string, unknown> = {};
    const done = new Set<string>();
    const visit = (feature: GridFeature, path: readonly string[]) => {
      if (done.has(feature.id)) return;
      if (path.includes(feature.id))
        throw new GridConfigError(
          'features',
          `feature dependency cycle: ${[...path, feature.id].join(' -> ')}`,
        );
      for (const id of feature.requires ?? []) {
        const dependency = pending.get(id);
        if (dependency) visit(dependency, [...path, feature.id]);
      }
      const api = feature.install(grid) as Record<string, unknown>;
      for (const key of Object.keys(api)) {
        if (key in target || key in contributed)
          throw new GridConfigError(
            'features',
            `feature "${feature.id}" would overwrite "${key}"`,
          );
      }
      Object.assign(contributed, api);
      Object.assign(target, api);
      installed.set(feature.id, feature);
      done.add(feature.id);
    };
    for (const feature of pending.values()) visit(feature, []);
    return contributed;
  };

  return {
    register,
    getFeatureIds: () => [...installed.keys()],
    hasFeature: (id) => installed.has(id),
    dispose() {
      for (const feature of [...installed.values()].reverse()) {
        try {
          feature.dispose?.();
        } catch {
          // A failing feature never blocks the others.
        }
      }
      installed.clear();
    },
  };
}
