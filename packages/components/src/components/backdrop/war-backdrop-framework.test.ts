import { afterEach, beforeEach, expect, expectTypeOf, test, vi } from 'vitest';
import { add } from './backdrop-test-utils.js';
import { WarBackdrop } from './war-backdrop.js';
import {
  BACKDROP_FEATURES,
  applyBackdropModel,
  backdropHydrationSignature,
  bindBackdropOpen,
  createBackdropAdapter,
  createBackdropFormState,
  flatRowAdapter,
  loadBackdropFeature,
  mountBackdropPortal,
  onBackdropEvent,
  registerBackdropAs,
  registerBackdropWithPrefix,
  renderBackdropStatic,
  warBackdropTestUtils,
  type WarBackdropEventMap,
} from './backdrop-framework.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});
const settle = async (ms = 300): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms);
};

test('BACKD-A08-F01 works as a plain custom element with synced attributes and standard events', async () => {
  const el = await add({ open: '' });
  await settle();
  expect(el.open).toBe(true);
  el.removeAttribute('open');
  await el.updateComplete;
  expect(el.open).toBe(false);
  await settle();
  const seen: string[] = [];
  el.addEventListener('war-show', () => seen.push('show'));
  void el.show();
  await settle();
  expect(seen).toEqual(['show']);
  const clone = el.cloneNode(true) as WarBackdrop;
  document.body.append(clone);
  expect(clone).toBeInstanceOf(WarBackdrop);
});

test('BACKD-A08-F02 a React-style controlled binding follows the component and is strict-mode safe', async () => {
  const el = await add();
  let value = false;
  const sets: boolean[] = [];
  const store = {
    get: () => value,
    set: (v: boolean) => {
      sets.push(v);
      value = v;
    },
  };
  const first = bindBackdropOpen(el, store);
  first.dispose();
  const bound = bindBackdropOpen(el, store);
  void el.show();
  await settle();
  expect(value).toBe(true);
  expect(sets).toEqual([true]);
  bound.dispose();
});

test('BACKD-A08-F03 signal-style bindings work without zones', async () => {
  const el = await add();
  let signal = true;
  const bound = bindBackdropOpen(el, {
    get: () => signal,
    set: (v) => {
      signal = v;
    },
  });
  await settle();
  expect(el.state).toBe('open');
  signal = false;
  bound.sync();
  await settle();
  expect(el.state).toBe('hidden');
  bound.dispose();
});

test('BACKD-A08-F04 a v-model style binding never loops', async () => {
  const el = await add();
  let writes = 0;
  let model = false;
  const bound = bindBackdropOpen(el, {
    get: () => model,
    set: (v) => {
      writes += 1;
      model = v;
    },
  });
  model = true;
  bound.sync();
  await settle();
  expect(writes).toBe(0);
  expect(el.state).toBe('open');
  bound.dispose();
});

test('BACKD-A08-F05 a model adapter drives the component like a Blazor binding', async () => {
  const el = await add();
  applyBackdropModel(el, { open: true, progress: 40, steps: ['a', 'b'] });
  await settle();
  expect(el.state).toBe('open');
  expect(el.getAttribute('steps')).toBe('a,b');
  expect(el.getAttribute('progress')).toBe('40');
});

test('BACKD-A08-F06 form state tracks dirty, reset and refuses outside updates while the user acts', async () => {
  const el = await add();
  const form = createBackdropFormState(el, false);
  expect(form.dirty()).toBe(false);
  void el.show();
  expect(form.external(false)).toBe(false);
  await settle();
  expect(form.dirty()).toBe(true);
  expect(form.external(false)).toBe(true);
  form.reset();
  expect(form.dirty()).toBe(false);
  form.dispose();
});

test('BACKD-A08-F07 server output is deterministic and hydration keeps the signature', async () => {
  const html = renderBackdropStatic({ open: true, locale: 'de', modal: false });
  expect(html).toBe('<war-backdrop locale="de" open></war-backdrop>');
  expect(renderBackdropStatic({ locale: 'de', open: true })).toBe(html);
  const host = document.createElement('div');
  host.innerHTML = html;
  const el = host.firstElementChild!;
  const before = backdropHydrationSignature(el);
  expect(before).toBe('locale=de|open=');
  document.body.append(host);
  await settle();
  const after = backdropHydrationSignature(el);
  expect(after.split('|')).toEqual(expect.arrayContaining(before.split('|')));
});

test('BACKD-A08-F08 event names carry typed details', async () => {
  expectTypeOf<WarBackdropEventMap['war-shown']['detail']['cause']>().toBeString();
  const el = await add();
  const causes: string[] = [];
  const off = onBackdropEvent(el, 'war-shown', (e) => causes.push(e.detail.cause));
  void el.show();
  await settle();
  expect(causes).toEqual(['method']);
  off();
});

test('BACKD-A08-F09 adapters convert legacy rows both ways and survive bad input', () => {
  const model = flatRowAdapter.toModel({ visible: true, pct: 30, stepList: 'x,y' });
  expect(model).toEqual({ open: true, progress: 30, steps: ['x', 'y'] });
  expect(flatRowAdapter.fromModel(model)).toEqual({
    visible: true,
    pct: 30,
    stepList: 'x,y',
  });
  const nested = createBackdropAdapter<{ ui: { on: boolean } }>(
    (s) => ({ open: s.ui.on, steps: [] }),
    (m) => ({ ui: { on: m.open } }),
  );
  expect(nested.toModel(undefined as never)).toEqual({ open: false, steps: [] });
});

test('BACKD-A08-F10 registers under another tag and portals clean up', async () => {
  const tag = registerBackdropWithPrefix('acme', WarBackdrop);
  expect(tag).toBe('acme-backdrop');
  expect(registerBackdropAs('acme-backdrop', WarBackdrop)).toBe(tag);
  expect(customElements.get(tag)).toBeDefined();
  const el = await add();
  const parent = el.parentElement!;
  const restore = mountBackdropPortal(el, undefined);
  expect(el.parentElement).not.toBe(parent);
  const owner = el.parentElement!;
  restore();
  expect(el.parentElement).toBe(parent);
  expect(owner.isConnected).toBe(false);
});

test('BACKD-A08-F11 features load once and a failure can be retried', async () => {
  expect(BACKDROP_FEATURES).toContain('i18n');
  const a = await loadBackdropFeature('i18n');
  const b = await loadBackdropFeature('i18n');
  expect(a).toBe(b);
  await expect(loadBackdropFeature('nope')).rejects.toThrow('Unknown');
  let calls = 0;
  const loaders = {
    x: () => {
      calls += 1;
      return calls === 1 ? Promise.reject(new Error('net')) : Promise.resolve({});
    },
  };
  await expect(loadBackdropFeature('x', loaders)).rejects.toThrow('net');
  await expect(loadBackdropFeature('x', loaders)).resolves.toEqual({});
});

test('BACKD-A08-F12 test utilities set data, interact and read state', async () => {
  const el = await add();
  warBackdropTestUtils.setData(el, { open: false, steps: ['a'] });
  void warBackdropTestUtils.interact(el, 'show');
  await settle();
  expect(warBackdropTestUtils.readState(el)).toEqual({ state: 'open', visible: true });
  void warBackdropTestUtils.interact(el, 'toggle');
  await settle();
  expect(warBackdropTestUtils.readState(el).visible).toBe(false);
});
