import type { PivotGridHost } from './pivot-grid-host.js';
import { PivotProviderSession } from './pivot-sources.js';
import type { CubeProvider } from './pivot-sources.js';

/** Executes providerConnect for WarPivotGrid. */
export async function handleProviderConnect(host: PivotGridHost): Promise<void> {
  const ds = host.dataSource;
  if (!ds?.provider) return;
  const session = new PivotProviderSession(ds.provider);
  host.session = session;
  try {
    const caps = await session.connect();
    if (caps.cube) await host.cubeSelect(ds.cube);
    await host.providerLoad();
  } catch (error) {
    host.emit('provider-error', { error });
  }
}

/** Executes cubeSelect for WarPivotGrid. */
export async function handleCubeSelect(host: PivotGridHost, cube: string | undefined): Promise<void> {
  const provider = host.dataSource?.provider as CubeProvider | undefined;
  if (!provider?.getCubes || !cube) return;
  const [meta, { cubeFields }] = await Promise.all([
    provider.getCubeMetadata(cube),
    import('./pivot-sources-cube.js'),
  ]);
  const previous = host.activeCube;
  host.cubeFieldList = cubeFields(meta);
  host.activeCube = cube;
  if (previous && previous !== cube) {
    host.rows = [];
    host.columns = [];
    host.values = [];
    host.overrides = { rows: new Map(), columns: new Map() };
    host.emit('state-reconciled', {
      reason: 'cube-changed',
      from: previous,
      to: cube,
    });
  }
}

/** Executes providerLoad for WarPivotGrid. */
export async function handleProviderLoad(host: PivotGridHost): Promise<void> {
  const session = host.session;
  if (!session) return;
  const id = ++host.seq;
  host.loading = true;
  try {
    const layout = host.currentLayout();
    const expanded = {
      rows: host.expandedKeys('rows'),
      columns: host.expandedKeys('columns'),
    };
    const { loadProviderResult } = await import('./pivot-sources-provider-load.js');
    const result = await loadProviderResult(session, layout, expanded);
    if (id === host.seq) host.result = host.post(result);
  } catch (error) {
    host.emit('provider-error', { error });
  } finally {
    if (id === host.seq) host.loading = false;
  }
}
