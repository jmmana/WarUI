import { expect, test, vi } from 'vitest';
import {
  PaletteLifecycle,
  paletteEventName,
  type PaletteEventType,
  type PaletteLifecycleDetail,
} from './lifecycle.js';

const TYPES: PaletteEventType[] = [
  'beforeOpen',
  'open',
  'afterOpen',
  'beforeClose',
  'close',
  'afterClose',
  'openChange',
];

function setup(show: () => unknown = () => undefined) {
  const host = new EventTarget();
  const log: PaletteEventType[] = [];
  const details: PaletteLifecycleDetail[] = [];
  for (const type of TYPES)
    host.addEventListener(paletteEventName(type), (event) => {
      log.push(type);
      details.push((event as CustomEvent<PaletteLifecycleDetail>).detail);
    });
  const lifecycle = new PaletteLifecycle({
    id: 'p1',
    host,
    show,
    hide: () => undefined,
  });
  return { host, log, details, lifecycle };
}

test('emits before, state change, then after once show has settled', async () => {
  let finish!: () => void;
  const { log, lifecycle } = setup(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  const opening = lifecycle.open();
  expect(log).toEqual(['beforeOpen', 'open', 'openChange']);
  expect(lifecycle.isOpen).toBe(true);
  finish();
  await expect(opening).resolves.toBe(true);
  expect(log).toEqual(['beforeOpen', 'open', 'openChange', 'afterOpen']);
});

test('a prevented beforeOpen changes nothing and emits nothing else', async () => {
  const show = vi.fn();
  const { host, log, lifecycle } = setup(show);
  host.addEventListener(paletteEventName('beforeOpen'), (event) =>
    event.preventDefault(),
  );
  await expect(lifecycle.open()).resolves.toBe(false);
  expect(log).toEqual(['beforeOpen']);
  expect(lifecycle.isOpen).toBe(false);
  expect(show).not.toHaveBeenCalled();
});

test('a prevented beforeClose keeps the palette open without openChange', async () => {
  const { host, log, lifecycle } = setup();
  await lifecycle.open();
  log.length = 0;
  host.addEventListener(
    paletteEventName('beforeClose'),
    (event) => event.preventDefault(),
    { once: true },
  );
  await expect(lifecycle.close()).resolves.toBe(false);
  expect(log).toEqual(['beforeClose']);
  expect(lifecycle.isOpen).toBe(true);
  await expect(lifecycle.close()).resolves.toBe(true);
  expect(lifecycle.isOpen).toBe(false);
});

test('every payload carries id, reason and source', async () => {
  const { details, lifecycle } = setup();
  await lifecycle.open({ reason: 'hotkey', source: 'keyboard' });
  await lifecycle.close();
  expect(details.length).toBeGreaterThan(0);
  expect(details[0]).toMatchObject({
    id: 'p1',
    type: 'beforeOpen',
    reason: 'hotkey',
    source: 'keyboard',
  });
  for (const detail of details) {
    expect(detail.id).toBe('p1');
    expect(typeof detail.reason).toBe('string');
    expect(typeof detail.source).toBe('string');
  }
  expect(details.at(-1)).toMatchObject({ reason: 'api', source: 'api' });
});

test('calls made from a before listener are ignored', async () => {
  const { host, lifecycle } = setup();
  await lifecycle.open();
  const nested = vi.fn();
  host.addEventListener(
    paletteEventName('beforeClose'),
    () => void lifecycle.close().then(nested),
    { once: true },
  );
  await lifecycle.close();
  expect(nested).toHaveBeenCalledWith(false);
  expect(lifecycle.isOpen).toBe(false);
});

test('close() called from afterOpen closes the palette', async () => {
  const { host, log, lifecycle } = setup();
  host.addEventListener(
    paletteEventName('afterOpen'),
    () => void lifecycle.close({ reason: 'handler' }),
    { once: true },
  );
  await lifecycle.open();
  expect(lifecycle.isOpen).toBe(false);
  expect(log).toContain('close');
});

test('reversing during show suppresses the superseded afterOpen', async () => {
  let finish!: () => void;
  const { log, lifecycle } = setup(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  const opening = lifecycle.open();
  await lifecycle.close();
  finish();
  await opening;
  expect(log).not.toContain('afterOpen');
  expect(log).toContain('afterClose');
});

test('destroy ignores cancellation and blocks later transitions', async () => {
  const { host, log, lifecycle } = setup();
  await lifecycle.open();
  host.addEventListener(paletteEventName('beforeClose'), (event) =>
    event.preventDefault(),
  );
  lifecycle.destroy();
  expect(lifecycle.isOpen).toBe(false);
  expect(log).toContain('close');
  await expect(lifecycle.open()).resolves.toBe(false);
});

test('toggle flips the state', async () => {
  const { lifecycle } = setup();
  await lifecycle.toggle();
  expect(lifecycle.isOpen).toBe(true);
  await lifecycle.toggle();
  expect(lifecycle.isOpen).toBe(false);
});