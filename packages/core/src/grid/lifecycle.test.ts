import { expect, it, vi } from 'vitest';
import { createGrid, GridDisposedError } from './create-grid.js';
import { GridLifecycleError } from './lifecycle.js';

function grid() {
  return createGrid({
    batching: 'sync',
    rows: [{ id: 1 }],
    columns: [],
    getRowId: (row) => row.id,
  });
}

it('signals readiness after rendering and measuring while preserving state through detach', async () => {
  const api = grid();
  const order: string[] = [];
  api.on('lifecycle:attached', () => order.push('attached'));
  api.on('lifecycle:ready', () => order.push('ready'));
  const ready = api.whenReady();
  const renderer = {
    render: () => {
      order.push('render');
    },
    measure: () => {
      order.push('measure');
    },
  };
  expect(api.getLifecyclePhase()).toBe('created');
  expect(() => api.detach()).toThrow(GridLifecycleError);
  await api.attach(renderer);
  await ready;
  await api.whenReady();
  expect(order).toEqual(['attached', 'render', 'measure', 'ready']);
  await expect(api.attach(renderer)).rejects.toThrow(GridLifecycleError);
  api.setSelection(['1']);
  api.detach();
  expect(api.getLifecyclePhase()).toBe('detached');
  await api.attach(renderer);
  expect(api.getState().selection.rowIds).toEqual(['1']);
});

it('interrupts a pending attachment on disposal and restores focus before detaching', async () => {
  const api = grid();
  const calls: string[] = [];
  const measure = vi.fn();
  const attaching = api.attach({
    render: (signal) => {
      signal.addEventListener('abort', () => calls.push('abort'));
      return new Promise(() => undefined);
    },
    measure,
    detach: () => {
      calls.push('detach');
    },
    restoreFocus: () => {
      calls.push('focus');
    },
  });
  const readiness = api.whenReady();
  api.dispose();
  await expect(attaching).rejects.toThrow(GridLifecycleError);
  await expect(readiness).rejects.toThrow(GridDisposedError);
  await expect(api.whenReady()).rejects.toThrow(GridDisposedError);
  expect(measure).not.toHaveBeenCalled();
  expect(calls).toEqual(['abort', 'focus', 'detach']);
});

it('cleans resources in reverse order and aggregates errors', () => {
  const api = grid();
  const order: string[] = [];
  const error = new Error('Plugin release failed');
  api.on('lifecycle:disposing', () => order.push('disposing'));
  api.on('lifecycle:disposed', () => order.push('disposed'));
  api.onDispose(() => order.push('first'));
  api.onDispose(() => {
    order.push('second');
    throw error;
  });
  expect(() => api.dispose()).toThrow(AggregateError);
  expect(order).toEqual(['disposing', 'second', 'first', 'disposed']);
  expect(api.isDisposed()).toBe(true);
  expect(() => api.dispose()).not.toThrow();
  expect(() => api.onDispose(() => undefined)).toThrow(GridDisposedError);
});

it('releases all tracked event listeners and observers over 100 mounts', () => {
  const listeners: ReturnType<typeof vi.fn>[] = [];
  const observer = vi.fn();
  for (let i = 0; i < 100; i++) {
    const api = grid();
    const windowListener = vi.fn();
    listeners.push(windowListener);
    const resize = new ResizeObserver(observer);
    resize.observe(document.body);
    const intersection = new IntersectionObserver(observer);
    intersection.observe(document.body);
    const disconnectResize = vi.spyOn(resize, 'disconnect');
    const disconnectIntersection = vi.spyOn(intersection, 'disconnect');
    window.addEventListener('resize', windowListener);
    api.onDispose(() => window.removeEventListener('resize', windowListener));
    api.onDispose(() => resize.disconnect());
    api.onDispose(() => intersection.disconnect());
    api.dispose();
    expect(disconnectResize).toHaveBeenCalledOnce();
    expect(disconnectIntersection).toHaveBeenCalledOnce();
  }
  window.dispatchEvent(new Event('resize'));
  for (const listener of listeners) expect(listener).not.toHaveBeenCalled();
});
