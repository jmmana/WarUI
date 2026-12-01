import { describe, expect, it } from 'vitest';
import { DockLayoutError, type DockPane } from './document-area.js';
import {
  assertSerializableParams,
  createContentBinder,
  findNonSerializable,
  type ContentStatus,
} from './content-binding.js';

const pane = (
  id: string,
  contentKey: string,
  params?: Record<string, unknown>,
): DockPane => ({
  id,
  kind: 'tool',
  title: id.toUpperCase(),
  contentKey,
  ...(params ? { params } : {}),
});

const flush = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('F07 serializability rules', () => {
  it('accepts plain JSON and reports the path of anything else', () => {
    expect(findNonSerializable({ a: [1, 'x', null, { b: true }] })).toBeUndefined();
    expect(findNonSerializable({ a: () => 1 })).toBe('$.a');
    expect(findNonSerializable({ a: [1, undefined] })).toBe('$.a[1]');
    expect(findNonSerializable({ n: Number.NaN })).toBe('$.n');
    expect(findNonSerializable({ n: Number.POSITIVE_INFINITY })).toBe('$.n');
    expect(findNonSerializable({ d: new Date() })).toBe('$.d');
    expect(findNonSerializable({ i: 1n })).toBe('$.i');
    expect(findNonSerializable({ s: Symbol('x') })).toBe('$.s');
  });

  it('detects cycles but allows shared references', () => {
    const cyclic: Record<string, unknown> = {};
    cyclic.self = cyclic;
    expect(findNonSerializable(cyclic)).toBe('$.self');
    const shared = { v: 1 };
    expect(findNonSerializable({ a: shared, b: shared })).toBeUndefined();
  });

  it('assertSerializableParams requires a plain object', () => {
    expect(() => assertSerializableParams({ ok: 1 })).not.toThrow();
    expect(() => assertSerializableParams([])).toThrow(DockLayoutError);
    expect(() => assertSerializableParams(null)).toThrow(DockLayoutError);
    expect(() => assertSerializableParams({ f() {} })).toThrow(/params\.f/);
  });
});

describe('F07 mount lifecycle', () => {
  it('mounts registered content once and leaves the pane JSON untouched', () => {
    const binder = createContentBinder<string>();
    const mounted: string[] = [];
    binder.on('paneMount', (e) => mounted.push(`${e.paneId}@${e.host}`));
    binder.registerContent('chart', () => ({}));
    const p = pane('a', 'chart', { series: 'x' });
    const before = JSON.stringify(p);
    binder.mountPane(p, 'host-a');
    expect(mounted).toEqual(['a@host-a']);
    expect(binder.getStatus('a')).toBe('mounted');
    expect(JSON.stringify(p)).toBe(before);
    expect(findNonSerializable(p)).toBeUndefined();
  });

  it('passes key, title, params and host to the factory', () => {
    const binder = createContentBinder<string>();
    let seen: unknown;
    binder.registerContent('chart', (ctx) => {
      seen = [ctx.paneId, ctx.contentKey, ctx.title, ctx.params, ctx.host];
    });
    binder.mountPane(pane('a', 'chart', { n: 1 }), 'h');
    expect(seen).toEqual(['a', 'chart', 'A', { n: 1 }, 'h']);
  });

  it('uses the contentResolver option; registrations take precedence', () => {
    const calls: string[] = [];
    const binder = createContentBinder<string>({
      contentResolver: (key) => () => {
        calls.push(`resolver:${key}`);
      },
    });
    binder.registerContent('chart', () => {
      calls.push('registered:chart');
    });
    binder.mountPane(pane('a', 'chart'), 'h');
    binder.mountPane(pane('b', 'table'), 'h');
    expect(calls).toEqual(['registered:chart', 'resolver:table']);
  });

  it('fires paneUnmount before instance.unmount, and only once', () => {
    const binder = createContentBinder<string>();
    const log: string[] = [];
    binder.on('paneUnmount', () => log.push('event'));
    binder.registerContent('chart', () => ({ unmount: () => log.push('unmount') }));
    binder.mountPane(pane('a', 'chart'), 'h');
    binder.unmountPane('a');
    binder.unmountPane('a');
    expect(log).toEqual(['event', 'unmount']);
    expect(binder.getStatus('a')).toBeUndefined();
  });

  it('rejects invalid panes and duplicate mounts', () => {
    const binder = createContentBinder<string>();
    expect(() => binder.mountPane({ id: 'a', kind: 'tool' }, 'h')).toThrow(DockLayoutError);
    expect(() => binder.mountPane(pane('a', 'chart', { f: () => 1 }), 'h')).toThrow(
      DockLayoutError,
    );
    binder.mountPane(pane('a', 'chart'), 'h');
    expect(() => binder.mountPane(pane('a', 'chart'), 'h')).toThrow(DockLayoutError);
    expect(() => binder.updateParams('zzz', {})).toThrow(DockLayoutError);
  });

  it('dispose unmounts every pane', () => {
    const binder = createContentBinder<string>();
    const unmounted: string[] = [];
    binder.registerContent('k', (ctx) => ({ unmount: () => unmounted.push(ctx.paneId) }));
    binder.mountPane(pane('a', 'k'), 'h');
    binder.mountPane(pane('b', 'k'), 'h');
    binder.dispose();
    expect(unmounted.sort()).toEqual(['a', 'b']);
  });
});

describe('F07 params changes', () => {
  it('calls the update hook without remounting', () => {
    const binder = createContentBinder<string>();
    const log: string[] = [];
    binder.on('paneMount', () => log.push('mount'));
    binder.on('paneUnmount', () => log.push('unmount'));
    binder.registerContent('k', () => ({ update: (p) => log.push(`update:${JSON.stringify(p)}`) }));
    binder.mountPane(pane('a', 'k', { n: 1 }), 'h');
    binder.updateParams('a', { n: 2 });
    expect(log).toEqual(['mount', 'update:{"n":2}']);
  });

  it('remounts when there is no update hook', () => {
    const binder = createContentBinder<string>();
    const log: string[] = [];
    binder.on('paneMount', () => log.push('mount'));
    binder.on('paneUnmount', () => log.push('unmount'));
    binder.registerContent('k', (ctx) => {
      log.push(`factory:${JSON.stringify(ctx.params)}`);
      return {};
    });
    binder.mountPane(pane('a', 'k', { n: 1 }), 'h');
    binder.updateParams('a', { n: 2 });
    expect(log).toEqual(['factory:{"n":1}', 'mount', 'unmount', 'factory:{"n":2}', 'mount']);
  });

  it('ignores unchanged params and rejects non-serializable ones', () => {
    const binder = createContentBinder<string>();
    let updates = 0;
    binder.registerContent('k', () => ({ update: () => updates++ }));
    binder.mountPane(pane('a', 'k', { n: 1 }), 'h');
    binder.updateParams('a', { n: 1 });
    expect(updates).toBe(0);
    expect(() => binder.updateParams('a', { n: () => 1 })).toThrow(DockLayoutError);
    expect(updates).toBe(0);
  });

  it('turns a throwing update hook into an error status', () => {
    const binder = createContentBinder<string>();
    binder.registerContent('k', () => ({
      update: () => {
        throw new Error('boom');
      },
    }));
    binder.mountPane(pane('a', 'k', { n: 1 }), 'h');
    binder.updateParams('a', { n: 2 });
    expect(binder.getStatus('a')).toBe('error');
  });
});

describe('F07 moving panes', () => {
  it('keeps the instance alive by default', () => {
    const binder = createContentBinder<string>();
    const log: string[] = [];
    binder.on('paneMount', () => log.push('mount'));
    binder.on('paneUnmount', () => log.push('unmount'));
    binder.registerContent('k', () => ({}));
    binder.mountPane(pane('a', 'k'), 'h1');
    binder.moveContent('a', 'h2');
    expect(log).toEqual(['mount']);
  });

  it('remounts into the new host when remountOnMove is true', () => {
    const binder = createContentBinder<string>({ remountOnMove: true });
    const hosts: string[] = [];
    binder.on('paneMount', (e) => hosts.push(e.host));
    const log: string[] = [];
    binder.on('paneUnmount', () => log.push('unmount'));
    binder.registerContent('k', () => ({}));
    binder.mountPane(pane('a', 'k'), 'h1');
    binder.moveContent('a', 'h2');
    expect(hosts).toEqual(['h1', 'h2']);
    expect(log).toEqual(['unmount']);
  });
});

describe('F07 registration and missing content', () => {
  it('shows missing after unregister and recovers on register', () => {
    const binder = createContentBinder<string>();
    const statuses: ContentStatus[] = [];
    binder.on('paneStatus', (e) => statuses.push(e.status));
    const log: string[] = [];
    binder.on('paneUnmount', () => log.push('unmount'));
    binder.registerContent('chart', () => ({ unmount: () => log.push('instance') }));
    binder.mountPane(pane('a', 'chart'), 'h');
    binder.unregisterContent('chart');
    expect(binder.getStatus('a')).toBe('missing');
    expect(log).toEqual(['unmount', 'instance']);
    binder.registerContent('chart', () => ({}));
    expect(binder.getStatus('a')).toBe('mounted');
    expect(statuses).toEqual(['mounted', 'missing', 'mounted']);
  });

  it('reports missing for keys nobody resolves', () => {
    const binder = createContentBinder<string>();
    binder.mountPane(pane('a', 'nothing'), 'h');
    expect(binder.getStatus('a')).toBe('missing');
  });

  it('keeps content that the contentResolver still resolves', () => {
    const binder = createContentBinder<string>({ contentResolver: () => () => ({}) });
    binder.registerContent('chart', () => ({}));
    binder.mountPane(pane('a', 'chart'), 'h');
    binder.unregisterContent('chart');
    expect(binder.getStatus('a')).toBe('mounted');
  });
});

describe('F07 resolver error isolation', () => {
  it('a throwing factory only affects its own pane', () => {
    const binder = createContentBinder<string>();
    const errors: unknown[] = [];
    binder.on('paneStatus', (e) => {
      if (e.status === 'error') errors.push(e.error);
    });
    binder.registerContent('bad', () => {
      throw new Error('boom');
    });
    binder.registerContent('good', () => ({}));
    binder.mountPane(pane('a', 'bad'), 'h');
    binder.mountPane(pane('b', 'good'), 'h');
    expect(binder.getStatus('a')).toBe('error');
    expect(binder.getStatus('b')).toBe('mounted');
    expect((errors[0] as Error).message).toBe('boom');
  });

  it('a throwing contentResolver is an error, not a crash', () => {
    const binder = createContentBinder<string>({
      contentResolver: () => {
        throw new Error('resolver');
      },
    });
    binder.mountPane(pane('a', 'x'), 'h');
    expect(binder.getStatus('a')).toBe('error');
  });

  it('a rejected async factory ends in error', async () => {
    const binder = createContentBinder<string>();
    binder.registerContent('k', () => Promise.reject(new Error('late')));
    binder.mountPane(pane('a', 'k'), 'h');
    expect(binder.getStatus('a')).toBe('loading');
    await flush();
    expect(binder.getStatus('a')).toBe('error');
  });

  it('a throwing unmount does not break other panes', () => {
    const binder = createContentBinder<string>();
    binder.registerContent('bad', () => ({
      unmount: () => {
        throw new Error('x');
      },
    }));
    binder.registerContent('good', () => ({}));
    binder.mountPane(pane('a', 'bad'), 'h');
    binder.mountPane(pane('b', 'good'), 'h');
    expect(() => binder.unmountPane('a')).not.toThrow();
    expect(binder.getStatus('b')).toBe('mounted');
  });
});

describe('F07 async resolution', () => {
  it('goes through loading and then mounted', async () => {
    const binder = createContentBinder<string>();
    const statuses: ContentStatus[] = [];
    let mounts = 0;
    binder.on('paneStatus', (e) => statuses.push(e.status));
    binder.on('paneMount', () => mounts++);
    const d = deferred<{ unmount(): void }>();
    binder.registerContent('k', () => d.promise);
    binder.mountPane(pane('a', 'k'), 'h');
    expect(mounts).toBe(0);
    d.resolve({ unmount() {} });
    await flush();
    expect(statuses).toEqual(['loading', 'mounted']);
    expect(mounts).toBe(1);
  });

  it('discards a result that arrives after the pane was closed', async () => {
    const binder = createContentBinder<string>();
    let mounts = 0;
    binder.on('paneMount', () => mounts++);
    const d = deferred<{ unmount(): void }>();
    let cancelled: boolean | undefined;
    let cleaned = 0;
    binder.registerContent('k', (ctx) => {
      void d.promise.then(() => {
        cancelled = ctx.isCancelled();
      });
      return d.promise;
    });
    binder.mountPane(pane('a', 'k'), 'h');
    binder.unmountPane('a');
    d.resolve({ unmount: () => cleaned++ });
    await flush();
    expect(cancelled).toBe(true);
    expect(mounts).toBe(0);
    expect(cleaned).toBe(1);
    expect(binder.getStatus('a')).toBeUndefined();
  });

  it('discards a stale result when params caused a remount', async () => {
    const binder = createContentBinder<string>();
    const pending: ReturnType<typeof deferred<{ tag: string }>>[] = [];
    const mounted: string[] = [];
    binder.on('paneMount', () => mounted.push('mount'));
    const tags: string[] = [];
    binder.registerContent('k', (ctx) => {
      const d = deferred<{ tag: string }>();
      pending.push(d);
      tags.push(JSON.stringify(ctx.params));
      return d.promise;
    });
    binder.mountPane(pane('a', 'k', { n: 1 }), 'h');
    binder.updateParams('a', { n: 2 });
    pending[0]?.resolve({ tag: 'old' });
    await flush();
    expect(mounted).toEqual([]);
    pending[1]?.resolve({ tag: 'new' });
    await flush();
    expect(mounted).toEqual(['mount']);
    expect(tags).toEqual(['{"n":1}', '{"n":2}']);
  });

  it('ignores a late rejection of a closed pane', async () => {
    const binder = createContentBinder<string>();
    const d = deferred<void>();
    const statuses: ContentStatus[] = [];
    binder.on('paneStatus', (e) => statuses.push(e.status));
    binder.registerContent('k', () => d.promise);
    binder.mountPane(pane('a', 'k'), 'h');
    binder.unmountPane('a');
    d.reject(new Error('late'));
    await flush();
    expect(statuses).toEqual(['loading']);
  });
});