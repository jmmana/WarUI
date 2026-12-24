/** A `dataSource` that brings pages instead of answering queries: its loaders are the paging ones. */
import { registerDataViewFeatures } from './features.js';
import type { WarDataViewPagingOptions } from './paging-options.js';

type Loaders = Pick<WarDataViewPagingOptions, 'load' | 'loadCursor' | 'resolveKey'>;

export interface WarDataViewPagedSource extends Loaders {
  mode?: 'remote';
}

interface SourceHost {
  paging?: WarDataViewPagingOptions;
  /** What `dataSource` was set to. */
  rawSource?: object;
}

/** Per host, the source taken into `paging` and the loaders it brought. */
const taken = new WeakMap<object, { source: object; loaders: Loaders }>();

/** The loaders of a source without `query`, bound to it. */
function getLoaders(source: WarDataViewPagedSource): Loaders {
  const loaders: Record<string, unknown> = {};
  for (const name of ['load', 'loadCursor', 'resolveKey'] as const)
    if (source[name]) loaders[name] = source[name].bind(source);
  return loaders;
}

/**
 * Keeps the loaders of the current source in `paging`, also when `paging` was
 * set again without them, and takes out the ones of a source no longer set.
 */
export function applyPagedSource(host: SourceHost): void {
  const raw = host.rawSource as { query?: unknown } | undefined;
  const source = raw && typeof raw.query !== 'function' ? (raw as WarDataViewPagedSource) : undefined;
  const last = taken.get(host);
  if (!source && !last) return;
  const isSame = last?.source === source;
  const loaders = isSame ? last!.loaders : source ? getLoaders(source) : {};
  const paging: Record<string, unknown> = { ...host.paging };
  if (isSame && Object.entries(loaders).every(([name, load]) => paging[name] === load)) return;
  if (!isSame) for (const name of Object.keys(last?.loaders ?? {})) delete paging[name];
  if (source) taken.set(host, { source, loaders });
  else taken.delete(host);
  Object.assign(paging, loaders);
  host.paging = Object.keys(paging).length ? paging : undefined;
}

registerDataViewFeatures({ applyPagedSource });
