import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createToaster, toastFor } from './toast-store.js';
import './war-toaster.js';
import './war-toast.js';
import type { WarToaster } from './war-toaster.js';
import type { WarToast } from './war-toast.js';

let n = 0;
const make = (config = {}) => {
  const id = `t${++n}`;
  const store = createToaster({
    id,
    bufferBeforeMount: false,
    enterDuration: 0,
    exitDuration: 0,
    ...config,
  });
  return { id, store, toast: toastFor(id) };
};

describe('toast store', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('auto-dismisses and resolves closed once', async () => {
    const { toast } = make();
    const handle = toast.success('Saved');
    expect(handle.state).toBe('visible');
    vi.advanceTimersByTime(4000);
    await expect(handle.closed).resolves.toMatchObject({ reason: 'timeout' });
    expect(handle.isActive()).toBe(false);
    expect(handle.update({ message: 'x' })).toBe(false);
    expect(handle.dismiss()).toBe(false);
  });

  it('upserts by id and counts duplicates', () => {
    const { toast } = make();
    toast('a', { id: 'x' });
    toast('b', { id: 'x' });
    expect(toast.getAll()).toHaveLength(1);
    const options = { dedupeKey: 'k', dedupeStrategy: 'count' } as const;
    toast('net', options);
    expect(toast('net', options).count).toBe(2);
  });

  it('keeps remaining time across independent pause sources', () => {
    const { toast, store } = make();
    const { id } = toast('a');
    vi.advanceTimersByTime(1000);
    toast.pause(id);
    store.pause(id, 'hover');
    store.resume(id, 'hover');
    vi.advanceTimersByTime(9000);
    expect(toast.getRemaining(id)).toBe(3000);
    toast.resume(id);
    vi.advanceTimersByTime(3000);
    expect(toast.isActive(id)).toBe(false);
  });

  it('queues by priority, applies overflow and bulk dismissal', () => {
    const { toast } = make({ maxVisible: 1 });
    toast('first', { duration: 0 });
    toast('low', { group: 'g' });
    toast('high', { priority: 2, group: 'g' });
    expect(toast.getQueue().map((t) => t.message)).toEqual(['high', 'low']);
    expect(toast.dismissGroup('g')).toBe(2);
    expect(toast.dismissAll({ keepPersistent: true })).toBe(0);
    const drop = make({ maxVisible: 1, queueOverflow: 'drop-oldest' });
    drop.toast('one');
    drop.toast('two');
    expect(drop.toast.getAll().map((t) => t.message)).toEqual(['two']);
  });

  it('lets beforeDismiss veto and survives a failing listener', () => {
    const { toast } = make();
    toast.on('removed', () => {
      throw new Error('boom');
    });
    const kept = toast('a', { beforeDismiss: () => false });
    kept.dismiss();
    expect(kept.isActive()).toBe(true);
    expect(toast.remove(kept.id)).toBe(true);
  });

  it('settles promise toasts and cancels them', async () => {
    const { toast } = make();
    const ok = toast.promise(Promise.resolve(2), {
      loading: 'Wait',
      success: (v) => `Got ${v}`,
      error: 'No',
    });
    await expect(ok.unwrap()).resolves.toBe(2);
    expect(toast.find((t) => t.id === ok.handle.id)?.message).toBe('Got 2');
    const controller = new AbortController();
    const stop = toast.promise(
      new Promise(() => {}),
      { loading: 'Wait', success: 'Yes', error: 'No', cancelled: 'Stopped' },
      { signal: controller.signal },
    );
    controller.abort();
    await expect(stop.unwrap()).rejects.toMatchObject({ name: 'AbortError' });
    expect(toast.find((t) => t.id === stop.handle.id)?.message).toBe('Stopped');
  });
});

describe('toast elements', () => {
  it('buffers until mounted, renders text safely and closes', async () => {
    const id = `el${++n}`;
    const toast = toastFor(id);
    const handle = toast.error('<b>x</b>');
    expect(handle.state).toBe('queued');
    const region = document.createElement('war-toaster') as WarToaster;
    region.toasterId = id;
    document.body.append(region);
    await region.updateComplete;
    const node = region.shadowRoot!.querySelector('[part=toast]')!;
    expect(node.getAttribute('role')).toBe('alert');
    expect(node.getAttribute('data-toast-id')).toBe(handle.id);
    expect(node.querySelector('[part=title]')!.textContent).toBe('<b>x</b>');
    region
      .shadowRoot!.querySelector<HTMLButtonElement>('[part=close]')!
      .click();
    await expect(handle.closed).resolves.toMatchObject({ reason: 'user' });
    region.remove();
  });

  it('creates one toast while the declarative element is open', async () => {
    const id = `el${++n}`;
    const element = document.createElement('war-toast') as WarToast;
    element.toasterId = id;
    element.message = 'a';
    element.open = true;
    document.body.append(element);
    await element.updateComplete;
    element.message = 'b';
    await element.updateComplete;
    expect(toastFor(id).getAll()).toHaveLength(1);
    expect(toastFor(id).getAll()[0]!.message).toBe('b');
    element.remove();
  });
});
