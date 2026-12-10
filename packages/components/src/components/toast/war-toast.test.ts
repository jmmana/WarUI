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

describe('toast actions and timing', () => {
  const wait = () => new Promise((resolve) => setTimeout(resolve, 20));
  const mount = async (id: string) => {
    const region = document.createElement('war-toaster') as WarToaster;
    region.toasterId = id;
    const store = createToaster({ id, enterDuration: 0, exitDuration: 0 });
    document.body.append(region);
    await region.updateComplete;
    return { region, store };
  };
  const buttons = (region: WarToaster) => [
    ...region.shadowRoot!.querySelectorAll<HTMLButtonElement>(
      '[part="action"]',
    ),
  ];

  it('confirms, offers retry on failure and lets a listener block', async () => {
    const { region, store } = await mount('actions');
    let calls = 0;
    const handle = store.show('Delete?', {
      action: {
        id: 'delete',
        label: 'Delete',
        confirm: true,
        onClick: () => {
          calls++;
          return Promise.reject(new Error('offline'));
        },
      },
    });
    await wait();
    buttons(region)[0]!.click();
    await region.updateComplete;
    expect(calls).toBe(0);
    buttons(region)[0]!.click();
    await wait();
    expect(buttons(region)[0]!.textContent.trim()).toBe('Retry');
    region.addEventListener('war-toast-action', (e) => e.preventDefault());
    buttons(region)[0]!.click();
    await region.updateComplete;
    buttons(region)[0]!.click();
    expect(calls).toBe(1);
    expect(handle.isActive()).toBe(true);
    region.remove();
    store.destroy();
  });

  it('clamps, adds reading time and keeps toasts with actions', () => {
    const store = createToaster({
      id: 'timing',
      minDuration: 2000,
      maxDuration: 9000,
      readingSpeed: 60,
      bufferBeforeMount: true,
    });
    const duration = (message: string, options = {}) => {
      const { id } = store.show(message, options);
      return store.find((t) => t.id === id)!.duration;
    };
    expect(duration('a', { duration: 100 })).toBe(2000);
    expect(duration('one two three')).toBe(7000);
    store.configure({ actionDuration: 'persistent' });
    expect(duration('a', { action: { id: 'x', label: 'X' } })).toBe(Infinity);
    store.destroy();
  });

  it('holds the queue and lets a priority toast bypass the limit', async () => {
    const { region, store } = await mount('queue');
    store.configure({ maxVisible: 1, bypassPriority: 10 });
    const first = store.show('one');
    store.show('two');
    store.show('urgent', { priority: 10 });
    expect(store.getQueue().map((t) => t.message)).toEqual(['two']);
    store.pauseQueue();
    store.dismissAll({ exclude: store.getQueue().map((t) => t.id) });
    await wait();
    expect(first.isActive()).toBe(false);
    expect(store.getQueue()).toHaveLength(1);
    store.resumeQueue();
    expect(store.getQueue()).toHaveLength(0);
    region.remove();
    store.destroy();
  });
});

describe('toast scope and queue bounds', () => {
  it('drops the oldest waiting toast, aborts by signal and extends', () => {
    const store = createToaster({ id: 'bounds', maxQueued: 2 });
    const controller = new AbortController();
    const first = store.show('1');
    store.show('2');
    const third = store.show('3', {
      signal: controller.signal,
      duration: 1000,
    });
    expect(first.isActive()).toBe(false);
    expect(store.extend(third.id, 500)).toBe(true);
    expect(store.getRemaining(third.id)).toBe(1500);
    controller.abort();
    expect(third.isActive()).toBe(false);
    store.destroy();
  });
});

describe('toaster i18n and text safety', () => {
  const mountRegion = async (
    id: string,
    props: Record<string, unknown> = {},
  ) => {
    const store = createToaster({
      id,
      bufferBeforeMount: false,
      enterDuration: 0,
      exitDuration: 0,
    });
    const region = document.createElement('war-toaster') as WarToaster;
    region.setAttribute('toaster-id', id);
    Object.assign(region, props);
    document.body.append(region);
    await region.updateComplete;
    return { region, store };
  };
  const q = (region: WarToaster, sel: string) =>
    region.shadowRoot!.querySelector<HTMLElement>(sel)!;

  it('merges message overrides, interpolates and pluralizes', async () => {
    const { region, store } = await mountRegion('i18n', {
      messages: {
        toastCloseWithTitle: 'Cerrar: {title}',
        toastQueued: {
          type: 'plural',
          argument: 'count',
          variants: { one: '# en espera', other: '# en espera (varios)' },
        },
      },
    });
    store.configure({ maxVisible: 1 });
    store.show('Subida', { duration: Infinity });
    store.show('b');
    store.show('c');
    await new Promise((r) => setTimeout(r, 20));
    expect(q(region, '[part="close"]').getAttribute('aria-label')).toBe(
      'Cerrar: Subida',
    );
    expect(q(region, '[part="queued"]').textContent).toContain('varios');
    expect(q(region, '[part="region"]').getAttribute('aria-label')).toBe(
      'Notifications',
    );
    region.messages = { toastRegion: 'Avisos' };
    await region.updateComplete;
    expect(q(region, '[part="region"]').getAttribute('aria-label')).toBe(
      'Avisos',
    );
    region.remove();
    store.destroy();
  });

  it('pseudo-localizes, isolates direction and strips invisible characters', async () => {
    const { region, store } = await mountRegion('pseudo', { pseudo: true });
    store.show('a‮b​c', { duration: Infinity });
    await new Promise((r) => setTimeout(r, 20));
    expect(q(region, '[part="region"]').getAttribute('aria-label')).toMatch(
      /^\[.*~+\]$/,
    );
    expect(q(region, '[part="title"]').textContent).toContain('abc');
    expect(q(region, '[part="title"]').getAttribute('dir')).toBe('auto');
    expect(q(region, '[data-testid="war-toast-neutral"]')).toBeTruthy();
    region.remove();
    store.destroy();
  });

  it('truncates long text on a code point', () => {
    const store = createToaster({ id: 'long', maxMessageLength: 4 });
    const { id } = store.show('😀😀😀😀😀😀');
    expect(store.find((t) => t.id === id)!.message).toBe('😀😀😀…');
    store.destroy();
  });
});

describe('toast content and variants', () => {
  const mountRegion = async (id: string) => {
    const store = createToaster({
      id,
      bufferBeforeMount: false,
      enterDuration: 0,
      exitDuration: 0,
    });
    const region = document.createElement('war-toaster') as WarToaster;
    region.setAttribute('toaster-id', id);
    document.body.append(region);
    await region.updateComplete;
    return { region, store };
  };
  const part = (region: WarToaster, name: string) =>
    region.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);

  it('falls back to neutral for unknown or odd-case types', () => {
    const store = createToaster({ id: 'types', bufferBeforeMount: false });
    const a = store.show('a', { type: 'Success' as 'success' });
    const b = store.show('b', { type: 'sparkle' as 'info' });
    expect(store.find((t) => t.id === a.id)!.type).toBe('success');
    expect(store.find((t) => t.id === b.id)!.type).toBe('neutral');
    store.destroy();
  });

  it('renders title tag, variant, avatar, clamp and expand', async () => {
    const { region, store } = await mountRegion('content');
    store.show('Export complete', {
      description: 'report.csv saved',
      titleTag: 'h3',
      variant: 'subtle',
      avatar: 'https://example.test/a.png',
      lines: 2,
      expandable: true,
      dir: 'rtl',
      lang: 'ar',
      duration: 0,
    });
    await new Promise((r) => setTimeout(r, 20));
    expect(part(region, 'title')!.tagName).toBe('H3');
    const toastEl = part(region, 'toast')!;
    expect(toastEl.dataset.variantStyle).toBe('subtle');
    expect(toastEl.dataset.lines).toBe('2');
    expect(toastEl.getAttribute('dir')).toBe('rtl');
    expect(part(region, 'avatar')!.tagName).toBe('IMG');
    const expand = part(region, 'expand')!;
    expect(expand.getAttribute('aria-expanded')).toBe('false');
    expand.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(part(region, 'toast')!.hasAttribute('data-expanded')).toBe(true);
    region.remove();
    store.destroy();
  });

  it('shows clamped determinate progress that can be updated', async () => {
    const { region, store } = await mountRegion('task');
    const handle = store.show('Uploading', { progressValue: 140, duration: 0 });
    await new Promise((r) => setTimeout(r, 20));
    expect((part(region, 'task-progress') as HTMLProgressElement).value).toBe(
      100,
    );
    handle.update({ message: 'Uploading', progressValue: 40 });
    await new Promise((r) => setTimeout(r, 20));
    expect((part(region, 'task-progress') as HTMLProgressElement).value).toBe(
      40,
    );
    region.remove();
    store.destroy();
  });
});
