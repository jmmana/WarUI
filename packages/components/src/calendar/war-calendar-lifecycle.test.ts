import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { WarCalendarOptions } from './war-calendar.js';
import {
  WarCalendarLifecycle,
  type LifecycleErrorDetail,
  type UpdateEventDetail,
} from './war-calendar-lifecycle.js';

let host: HTMLElement;
let calendar: WarCalendarLifecycle | undefined;

const tick = () => Promise.resolve();
const settle = async () => {
  for (let i = 0; i < 4; i += 1) await tick();
};

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
});

afterEach(() => {
  calendar?.destroy();
  calendar = undefined;
  host.remove();
  vi.restoreAllMocks();
});

const record = (target: WarCalendarLifecycle) => {
  const log: string[] = [];
  for (const name of [
    'beforemount',
    'mount',
    'beforeupdate',
    'update',
    'beforedestroy',
    'destroy',
  ] as const) {
    target.on(name, () => {
      log.push(name);
    });
  }
  return log;
};

describe('CALE-A01-F16 lifecycle events', () => {
  it('emits events in the guaranteed order', async () => {
    calendar = new WarCalendarLifecycle(host);
    const log = record(calendar);
    calendar.mount();
    calendar.setOptions({ showFooter: false });
    await settle();
    calendar.setOptions({ showFooter: true });
    await settle();
    calendar.destroy();
    expect(log).toEqual([
      'beforemount',
      'mount',
      'beforeupdate',
      'update',
      'beforeupdate',
      'update',
      'beforedestroy',
      'destroy',
    ]);
  });

  it('fires mount only after the DOM is attached and laid out', () => {
    calendar = new WarCalendarLifecycle(host);
    const seen: Record<string, boolean> = {};
    calendar.on('beforemount', () => {
      seen.beforeAttached = host.querySelector('.war-calendar') !== null;
    });
    calendar.on('mount', () => {
      seen.attached = host.querySelector('.war-calendar') !== null;
      seen.laidOut = calendar?.getRegionElement('body') !== null;
    });
    calendar.mount();
    expect(seen).toEqual({
      beforeAttached: false,
      attached: true,
      laidOut: true,
    });
  });

  it('cancels an update when beforeupdate returns false and lists changed keys', async () => {
    calendar = new WarCalendarLifecycle(host);
    calendar.mount();
    const changed: unknown[] = [];
    let updates = 0;
    calendar.on('beforeupdate', (detail) => {
      changed.push(detail.changed);
      return false;
    });
    calendar.on('update', () => {
      updates += 1;
    });
    calendar.setOptions({ showFooter: false, showHeader: false });
    await settle();
    expect(changed).toEqual([['showFooter', 'showHeader']]);
    expect(updates).toBe(0);
    expect(calendar.getOption('showFooter')).toBe(true);
    expect(calendar.getRegionElement('footer')).not.toBeNull();
  });

  it('runs the other handlers and emits an error event when a handler throws', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const boom = new Error('boom');
    const calls: string[] = [];
    const errors: LifecycleErrorDetail[] = [];
    calendar = new WarCalendarLifecycle(host);
    calendar.on('error', (detail) => {
      errors.push(detail);
    });
    calendar.on('mount', () => {
      throw boom;
    });
    calendar.on('mount', () => {
      calls.push('second');
    });
    calendar.mount();
    expect(calls).toEqual(['second']);
    expect(errors).toEqual([{ event: 'mount', error: boom }]);
  });

  it('queues setOptions made inside an update handler instead of recursing', async () => {
    calendar = new WarCalendarLifecycle(host);
    calendar.mount();
    let depth = 0;
    let maxDepth = 0;
    const updates: string[] = [];
    calendar.on('update', (detail) => {
      depth += 1;
      maxDepth = Math.max(maxDepth, depth);
      updates.push(detail.changed.join());
      if (detail.changed.includes('showFooter')) {
        calendar?.setOptions({ showToolbar: false });
      }
      depth -= 1;
    });
    calendar.setOptions({ showFooter: false });
    await settle();
    expect(updates).toEqual(['showFooter', 'showToolbar']);
    expect(maxDepth).toBe(1);
    expect(calendar.getRegionElement('toolbar')).toBeNull();
  });

  it('keeps dispatching safely when off() is called during dispatch', () => {
    calendar = new WarCalendarLifecycle(host);
    const calls: string[] = [];
    const second = () => {
      calls.push('b');
    };
    calendar.on('mount', () => {
      calls.push('a');
      calendar?.off('mount', second);
    });
    calendar.on('mount', second);
    calendar.mount();
    expect(calls).toEqual(['a']);
  });

  it('supports once()', async () => {
    calendar = new WarCalendarLifecycle(host);
    calendar.mount();
    let calls = 0;
    calendar.once('update', () => {
      calls += 1;
    });
    calendar.setOptions({ showFooter: false });
    await settle();
    calendar.setOptions({ showFooter: true });
    await settle();
    expect(calls).toBe(1);
  });

  it('stops the dispatch when destroy is called inside a mount handler', () => {
    calendar = new WarCalendarLifecycle(host);
    const log: string[] = [];
    calendar.on('mount', () => {
      log.push('first');
      calendar?.destroy();
    });
    calendar.on('mount', () => {
      log.push('second');
    });
    calendar.on('destroy', () => {
      log.push('destroy');
    });
    calendar.mount();
    expect(log).toEqual(['first', 'destroy']);
    expect(host.querySelector('.war-calendar')).toBeNull();
  });

  it('fires no events after destroy and warns once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    calendar = new WarCalendarLifecycle(host);
    const log = record(calendar);
    calendar.mount();
    calendar.destroy();
    const length = log.length;
    calendar.mount();
    calendar.setOptions({ showFooter: false });
    calendar.on('mount', () => {
      log.push('late');
    });
    calendar.getOption('showFooter');
    await settle();
    expect(log).toHaveLength(length);
    expect(log.at(-1)).toBe('destroy');
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('CALE-A01-F17 batched option updates', () => {
  it('renders once for many synchronous setOptions calls', async () => {
    calendar = new WarCalendarLifecycle(host);
    calendar.mount();
    const updates: UpdateEventDetail[] = [];
    calendar.on('update', (detail) => {
      updates.push(detail);
    });
    const before = calendar.renderCount;
    calendar.setOptions({ showHeader: false });
    calendar.setOptions({ showToolbar: false });
    calendar.setOptions({ showFooter: false });
    calendar.setOptions({ headingLevel: 3 });
    calendar.setOptions({ label: 'Compact' });
    calendar.setOptions({ toolbarLabel: 'Compact toolbar' });
    await settle();
    expect(calendar.renderCount).toBe(before + 1);
    expect(updates).toHaveLength(1);
    expect(updates[0]?.changed).toHaveLength(6);
  });

  it('does not render when a value equals the current one', async () => {
    calendar = new WarCalendarLifecycle(host);
    calendar.mount();
    let updates = 0;
    calendar.on('update', () => {
      updates += 1;
    });
    const before = calendar.renderCount;
    calendar.setOptions({ showFooter: true, headingLevel: 2 });
    calendar.setOptions({ showFooter: false });
    calendar.setOptions({ showFooter: true });
    await settle();
    expect(updates).toBe(0);
    expect(calendar.renderCount).toBe(before);
  });

  it('renders separately for changes made in separate tasks', async () => {
    calendar = new WarCalendarLifecycle(host);
    calendar.mount();
    const before = calendar.renderCount;
    calendar.setOptions({ showFooter: false });
    await settle();
    calendar.setOptions({ showToolbar: false });
    await settle();
    expect(calendar.renderCount).toBe(before + 2);
  });

  it('defers rendering until an async batch settles', async () => {
    calendar = new WarCalendarLifecycle(host);
    calendar.mount();
    const updates: UpdateEventDetail[] = [];
    calendar.on('update', (detail) => {
      updates.push(detail);
    });
    let midpoint = -1;
    await calendar.batch(async () => {
      calendar?.setOptions({ showHeader: false });
      await new Promise<void>((resolve) => setTimeout(resolve, 5));
      midpoint = updates.length;
      calendar?.setOptions({ showFooter: false });
    });
    expect(midpoint).toBe(0);
    expect(updates).toHaveLength(1);
    expect(updates[0]?.changed).toEqual(['showHeader', 'showFooter']);
  });

  it('renders at the end of a synchronous batch', () => {
    calendar = new WarCalendarLifecycle(host);
    calendar.mount();
    const before = calendar.renderCount;
    calendar.batch(() => {
      calendar?.setOptions({ showHeader: false });
      calendar?.setOptions({ showFooter: false });
    });
    expect(calendar.renderCount).toBe(before + 1);
    expect(calendar.getRegionElement('header')).toBeNull();
  });

  it('reports previous and next values in the update payload', async () => {
    calendar = new WarCalendarLifecycle(host);
    calendar.mount();
    const updates: UpdateEventDetail[] = [];
    calendar.on('update', (detail) => {
      updates.push(detail);
    });
    calendar.setOptions({ showFooter: false });
    await settle();
    expect(updates[0]?.changes).toEqual({
      showFooter: { previous: true, next: false },
    });
  });

  it('applies valid keys and reports invalid ones', async () => {
    calendar = new WarCalendarLifecycle(host);
    calendar.mount();
    const invalid: (string | undefined)[] = [];
    calendar.on('error', (detail) => {
      invalid.push(detail.option);
    });
    calendar.setOptions({
      headingLevel: 9,
      showFooter: false,
      bogus: 1,
    } as unknown as WarCalendarOptions);
    await settle();
    expect(calendar.getRegionElement('footer')).toBeNull();
    expect(calendar.getOption('headingLevel')).toBe(2);
    expect(invalid.sort()).toEqual(['bogus', 'headingLevel']);
  });

  it('ignores setOptions during destroy with a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    calendar = new WarCalendarLifecycle(host);
    const log = record(calendar);
    calendar.on('beforedestroy', () => {
      calendar?.setOptions({ showFooter: false });
    });
    calendar.mount();
    calendar.destroy();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(log).not.toContain('update');
  });

  it('compares function options by reference', async () => {
    const renderer = () => undefined;
    calendar = new WarCalendarLifecycle(host, { renderRegion: renderer });
    calendar.mount();
    let updates = 0;
    calendar.on('update', () => {
      updates += 1;
    });
    calendar.setOptions({ renderRegion: renderer });
    await settle();
    expect(updates).toBe(0);
    calendar.setOptions({ renderRegion: () => undefined });
    await settle();
    expect(updates).toBe(1);
  });

  it('applies options silently before mount', () => {
    calendar = new WarCalendarLifecycle(host);
    const log = record(calendar);
    calendar.setOptions({ showFooter: false });
    expect(log).toEqual([]);
    calendar.mount();
    expect(calendar.getRegionElement('footer')).toBeNull();
  });

  it('warns about showBody false without reporting an update', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    calendar = new WarCalendarLifecycle(host);
    calendar.mount();
    let updates = 0;
    calendar.on('update', () => {
      updates += 1;
    });
    calendar.setOptions({ showBody: false });
    await settle();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(updates).toBe(0);
  });
});

describe('CALE-A01-F18 destroy and cleanup', () => {
  it('removes the DOM and is idempotent', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    calendar = new WarCalendarLifecycle(host);
    let destroyed = 0;
    calendar.on('destroy', () => {
      destroyed += 1;
    });
    calendar.mount();
    expect(calendar.isDestroyed).toBe(false);
    calendar.destroy();
    calendar.destroy();
    expect(destroyed).toBe(1);
    expect(calendar.isDestroyed).toBe(true);
    expect(host.querySelector('.war-calendar')).toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  it('cancels pending updates on destroy', async () => {
    calendar = new WarCalendarLifecycle(host);
    const log = record(calendar);
    calendar.mount();
    calendar.setOptions({ showFooter: false });
    calendar.destroy();
    await settle();
    expect(log).toEqual(['beforemount', 'mount', 'beforedestroy', 'destroy']);
  });

  it('restores host attributes and children when restoreHost is on', () => {
    host.setAttribute('data-host', 'original');
    const original = document.createElement('p');
    host.append(original);
    calendar = new WarCalendarLifecycle(host);
    calendar.mount();
    host.setAttribute('data-host', 'changed');
    host.setAttribute('data-extra', '1');
    host.append(document.createElement('span'));
    calendar.destroy();
    expect(host.getAttributeNames()).toEqual(['data-host']);
    expect(host.getAttribute('data-host')).toBe('original');
    expect([...host.childNodes]).toEqual([original]);
  });

  it('leaves host changes in place when restoreHost is off', () => {
    host.setAttribute('data-host', 'original');
    calendar = new WarCalendarLifecycle(host, { restoreHost: false });
    calendar.mount();
    host.setAttribute('data-host', 'changed');
    host.append(document.createElement('span'));
    calendar.destroy();
    expect(host.getAttribute('data-host')).toBe('changed');
    expect(host.querySelector('span')).not.toBeNull();
    expect(host.querySelector('.war-calendar')).toBeNull();
  });

  it('moves focus to a focusable host', () => {
    host.setAttribute('tabindex', '-1');
    const button = document.createElement('button');
    calendar = new WarCalendarLifecycle(host, { toolbarContent: button });
    calendar.mount();
    button.focus();
    expect(document.activeElement).toBe(button);
    calendar.destroy();
    expect(document.activeElement).toBe(host);
  });

  it('falls back to document.body when the host is not focusable', () => {
    const button = document.createElement('button');
    calendar = new WarCalendarLifecycle(host, { toolbarContent: button });
    calendar.mount();
    button.focus();
    calendar.destroy();
    expect(document.activeElement).toBe(document.body);
  });

  it('destroys cleanly when the host was removed externally', () => {
    calendar = new WarCalendarLifecycle(host);
    calendar.mount();
    host.remove();
    expect(() => calendar?.destroy()).not.toThrow();
    expect(host.querySelector('.war-calendar')).toBeNull();
  });

  it('stays flat over 100 mount/destroy cycles', () => {
    const windowAdd = vi.spyOn(window, 'addEventListener');
    const windowRemove = vi.spyOn(window, 'removeEventListener');
    const documentAdd = vi.spyOn(document, 'addEventListener');
    const documentRemove = vi.spyOn(document, 'removeEventListener');
    host.append(document.createElement('p'));
    const nodes = () => host.querySelectorAll('*').length;
    const baseline = nodes();
    for (let i = 0; i < 100; i += 1) {
      const instance = new WarCalendarLifecycle(host, { toolbarContent: 'Tools' });
      instance.on('update', () => {});
      instance.mount();
      instance.setOptions({ showFooter: false });
      instance.destroy();
    }
    expect(nodes()).toBe(baseline);
    expect(host.childNodes).toHaveLength(1);
    expect(windowAdd.mock.calls.length - windowRemove.mock.calls.length).toBe(0);
    expect(documentAdd.mock.calls.length - documentRemove.mock.calls.length).toBe(0);
  });
});