import { describe, expect, it } from 'vitest';
import {
  GridEventHook,
  gridCreateStore,
  gridRequireProvider,
  gridSubscribeSlice,
} from './react-hooks-core.js';

const makeBus = () => {
  const handlers = new Set<(p: unknown) => void>();
  return {
    handlers,
    on: (_: string, fn: (p: unknown) => void) => {
      handlers.add(fn);
      return () => handlers.delete(fn);
    },
    emit: (p: unknown) => handlers.forEach((h) => h(p)),
  };
};
describe('react hooks core', () => {
  it('slice re-renders only when selection changes', () => {
    const store = gridCreateStore({ sort: 'a', filter: 'x' });
    const seen: string[] = [];
    gridSubscribeSlice(
      store,
      (s) => s.sort,
      (v) => seen.push(v),
    );
    store.set({ sort: 'a', filter: 'y' });
    store.set({ sort: 'b', filter: 'y' });
    expect(seen).toEqual(['b']);
  });
  it('one event subscription across re-renders, released on unmount', () => {
    const bus = makeBus();
    const hook = new GridEventHook(bus, 'rowClick');
    const calls: number[] = [];
    hook.render(() => calls.push(1));
    hook.render(() => calls.push(2));
    hook.render(() => calls.push(3));
    expect(bus.handlers.size).toBe(1);
    bus.emit(null);
    expect(calls).toEqual([3]);
    hook.unmount();
    expect(bus.handlers.size).toBe(0);
  });
  it('throws outside the provider', () =>
    expect(() => gridRequireProvider(undefined, 'useWarGridApi')).toThrow(
      /WarGridProvider/,
    ));
});
