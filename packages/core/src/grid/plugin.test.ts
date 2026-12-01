import { expect, it, vi } from 'vitest';
import { createGrid, GridDisposedError } from './create-grid.js';
import {
  definePlugin,
  PluginConflictError,
  PluginCycleError,
  PluginDependencyError,
  PluginError,
  type GridPlugin,
  type PluginContext,
} from './plugin.js';

type Row = { id: number };
const make = (plugins: readonly GridPlugin<Row>[] = []) =>
  createGrid<Row>({
    batching: 'sync',
    rows: [{ id: 1 }],
    columns: [{ id: 'id', field: 'id' }],
    plugins,
  });
const plugin = (id: string, dependsOn?: string[]) =>
  definePlugin<Row>({ id, version: '1.0.0', ...(dependsOn && { dependsOn }) });

it('initialises plugins in dependency order', () => {
  const order: string[] = [];
  const track = (id: string, dependsOn: string[] = []) =>
    definePlugin<Row>({
      id,
      version: '1.0.0',
      dependsOn,
      setup: () => {
        order.push(id);
      },
    });
  const api = make([track('c', ['b']), track('b', ['a']), track('a')]);
  expect(order).toEqual(['a', 'b', 'c']);
  expect(api.getPlugins().map((info) => info.id)).toEqual(['a', 'b', 'c']);
});

it('reports dependency cycles with their path', () => {
  expect(() => make([plugin('a', ['b']), plugin('b', ['a'])])).toThrow(
    'a -> b -> a',
  );
  try {
    make([plugin('x', ['x'])]);
  } catch (error) {
    expect(error).toBeInstanceOf(PluginCycleError);
    expect((error as PluginCycleError).path).toEqual(['x', 'x']);
  }
});

it('rejects missing dependencies, versions conflicts and shortcut conflicts', async () => {
  expect(() => make([plugin('a', ['missing'])])).toThrow(PluginDependencyError);
  const api = make([plugin('a')]);
  await expect(
    api.registerPlugin(definePlugin<Row>({ id: 'a', version: '2.0.0' })),
  ).rejects.toThrow('version 1.0.0');
  await expect(api.registerPlugin(plugin('a'))).rejects.toThrow(
    PluginConflictError,
  );
  const keyed = (id: string, key: string) =>
    definePlugin<Row>({
      id,
      version: '1.0.0',
      keybindings: [{ key, description: 'Do it' }],
    });
  await api.registerPlugin(keyed('k1', 'Ctrl+Z'));
  await expect(api.registerPlugin(keyed('k2', 'ctrl + z'))).rejects.toThrow(
    'conflicts with plugin "k1"',
  );
  expect(() => definePlugin<Row>({ id: '', version: '1' })).toThrow(
    PluginError,
  );
});

it('runs setup and teardown on runtime registration and releases context resources', async () => {
  const api = make();
  const calls: string[] = [];
  const registered = vi.fn();
  api.on('plugin:registered', registered);
  const counter = definePlugin<Row>({
    id: 'counter',
    version: '1.0.0',
    setup(ctx) {
      calls.push('setup');
      ctx.on('sortChanged', () => calls.push('sort'));
    },
    teardown() {
      calls.push('teardown');
    },
  });
  await api.registerPlugin(counter);
  expect(registered).toHaveBeenCalledWith({ id: 'counter', version: '1.0.0' });
  api.setSort([{ columnId: 'id', direction: 'asc' }]);
  await api.unregisterPlugin('counter');
  api.setSort([]);
  expect(calls).toEqual(['setup', 'sort', 'teardown']);
  expect(api.getPlugins()).toEqual([]);
  await expect(api.unregisterPlugin('counter')).rejects.toThrow(PluginError);
});

it('rejects unregistering a plugin that others depend on', async () => {
  const api = make([plugin('a'), plugin('b', ['a'])]);
  await expect(api.unregisterPlugin('a')).rejects.toThrow('required by b');
  await api.unregisterPlugin('b');
  await api.unregisterPlugin('a');
  expect(api.getPlugins()).toHaveLength(0);
});

it('awaits async setup and rolls back when it fails', async () => {
  const api = make();
  const cleanup = vi.fn();
  await expect(
    api.registerPlugin(
      definePlugin<Row>({
        id: 'bad',
        version: '1.0.0',
        async setup(ctx) {
          ctx.onCleanup(cleanup);
          await Promise.resolve();
          throw new Error('setup failed');
        },
      }),
    ),
  ).rejects.toThrow('setup failed');
  expect(cleanup).toHaveBeenCalledOnce();
  expect(api.getPlugins()).toEqual([]);
  await api.registerPlugin(
    definePlugin<Row>({
      id: 'slow',
      version: '1.0.0',
      setup: () => Promise.resolve(),
    }),
  );
  expect(api.getPlugins()).toHaveLength(1);
});

it('exposes only the documented context', async () => {
  const api = make();
  let seen: PluginContext<Row> | undefined;
  await api.registerPlugin(
    definePlugin<Row>({
      id: 'ctx',
      version: '1.0.0',
      setup(ctx) {
        seen = ctx;
      },
    }),
  );
  expect(Object.keys(seen ?? {}).sort()).toEqual([
    'getState',
    'hasCapability',
    'on',
    'onCleanup',
    'pluginId',
    'provideCapability',
    'signal',
    'subscribe',
  ]);
  expect(seen?.getState().version).toBe(0);
  await api.unregisterPlugin('ctx');
  expect(seen?.signal.aborted).toBe(true);
});

it('rejects registration after dispose and tears plugins down on dispose', async () => {
  const teardown = vi.fn();
  const api = make([
    definePlugin<Row>({ id: 'a', version: '1.0.0', teardown }),
  ]);
  api.dispose();
  expect(teardown).toHaveBeenCalledOnce();
  await expect(api.registerPlugin(plugin('b'))).rejects.toThrow(
    GridDisposedError,
  );
});
