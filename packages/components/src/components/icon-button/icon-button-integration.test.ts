import { afterEach, expect, test, vi } from 'vitest';
import {
  ICON_BUTTON_ADAPTERS,
  bindIconButton,
  createIconButton,
  createIconButtonBatcher,
  createIconButtonClock,
  createIconButtonContainer,
  createIconButtonDiagnostics,
  createIconButtonFeed,
  createIconButtonField,
  createIconButtonLoader,
  createIconButtonTestHelper,
  defineScopedIconButton,
  frameBudget,
  guardIconButton,
  iconButtonHydrationMatches,
  iconButtonSizeForWidth,
  mountManyIconButtons,
  onIconButtonEvent,
  readIconButtonModel,
  renderIconButtonHtml,
  resolveIconButtonData,
  runMountCycles,
  snapshotIconButton,
  summarizeIconButtonModels,
} from './icon-button-integration.js';
import './war-icon-button.js';
import type { WarIconButton } from './war-icon-button.js';

async function add(
  model: Parameters<typeof createIconButton>[1] = {
    label: 'Like',
    toggle: true,
  },
): Promise<WarIconButton> {
  const el = createIconButton(document, model);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
afterEach(() => document.body.replaceChildren());

test('plain element keeps attributes and properties in sync', async () => {
  const el = await add();
  expect(readIconButtonModel(el)).toMatchObject({
    label: 'Like',
    toggle: true,
  });
  el.setAttribute('icon', 'star');
  expect(readIconButtonModel(el).icon).toBe('star');
});

test('binding is two-way without update loops and can be controlled', async () => {
  const el = await add();
  const seen: boolean[] = [];
  const b = bindIconButton(el, { onChange: (a) => seen.push(a) });
  el.click();
  await el.updateComplete;
  expect(seen).toEqual([true]);
  b.set({ active: false });
  expect(el.active).toBe(false);
  expect(seen).toEqual([true]);
  b.destroy();
  el.click();
  expect(seen).toEqual([true]);

  const controlled = await add();
  const changes: boolean[] = [];
  bindIconButton(controlled, {
    value: false,
    onChange: (a) => changes.push(a),
  });
  controlled.click();
  await controlled.updateComplete;
  expect(controlled.active).toBe(false);
  expect(changes).toEqual([true]);
});

test('form field tracks dirty state and external updates', async () => {
  const el = await add();
  const field = createIconButtonField(el, false);
  el.click();
  expect(field.dirty).toBe(true);
  field.setExternal(true);
  expect(field.dirty).toBe(false);
  expect(el.active).toBe(true);
  el.click();
  field.reset();
  expect(field.value).toBe(true);
});

test('server markup is escaped and matches the client', async () => {
  const html = renderIconButtonHtml({
    label: 'A "b" <c>',
    icon: 'star',
    toggle: true,
  });
  expect(html).not.toContain('<c>');
  const el = await add({ label: 'A "b" <c>', icon: 'star', toggle: true });
  expect(iconButtonHydrationMatches(el, html)).toBe(true);
  el.icon = 'bold';
  expect(iconButtonHydrationMatches(el, html)).toBe(false);
});

test('typed events and adapters round-trip', async () => {
  const el = await add();
  const handler = vi.fn<(a: boolean) => void>();
  const off = onIconButtonEvent(el, 'war-icon-button-toggle', (e) =>
    handler(e.detail.active),
  );
  el.click();
  off();
  el.click();
  expect(handler).toHaveBeenCalledTimes(1);
  const item = { title: 'Bold', glyph: 'bold', enabled: false, checked: true };
  expect(
    ICON_BUTTON_ADAPTERS.legacy.fromModel(
      ICON_BUTTON_ADAPTERS.legacy.toModel(item),
    ),
  ).toEqual(item);
  const entry = {
    text: 'Pin',
    iconName: 'star',
    isDisabled: false,
    selected: true,
  };
  expect(
    ICON_BUTTON_ADAPTERS.menu.fromModel(
      ICON_BUTTON_ADAPTERS.menu.toModel(entry),
    ),
  ).toEqual(entry);
});

test('scoped tags coexist and containers clean up', () => {
  const tag = defineScopedIconButton('teamb');
  expect(defineScopedIconButton('teamb')).toBe(tag);
  expect(() => defineScopedIconButton('Bad Prefix')).toThrow();
  const c = createIconButtonContainer(document.body, tag);
  c.mount({ label: 'One' });
  expect(document.body.querySelectorAll(tag)).toHaveLength(1);
  c.dispose();
  expect(document.body.children).toHaveLength(0);
});

test('loader loads once, reports bytes and falls back on failure', async () => {
  const ok = vi.fn(() => Promise.resolve());
  const loader = createIconButtonLoader([
    { name: 'tooltip', bytes: 100, load: ok },
    {
      name: 'bad',
      bytes: 50,
      load: () => Promise.reject(new Error('offline')),
    },
  ]);
  expect(await loader.use('tooltip')).toBe('loaded');
  expect(await loader.use('tooltip')).toBe('cached');
  expect(await loader.use('bad')).toBe('fallback');
  expect(await loader.use('missing')).toBe('fallback');
  expect(ok).toHaveBeenCalledTimes(1);
  expect(loader.bytes).toBe(100);
});

test('test helper acts and logs', async () => {
  const el = await add();
  const h = createIconButtonTestHelper(el);
  expect(h.run('toggle')).toContain('active=true');
  h.run('disable');
  expect(el.disabled).toBe(true);
  expect(h.log).toHaveLength(2);
});

test('batcher coalesces writes and the feed touches only changes', async () => {
  const el = await add();
  const b = createIconButtonBatcher(el);
  b.set({ label: 'A' });
  b.set({ label: 'B', icon: 'star' });
  await Promise.resolve();
  expect(b.flushes).toBe(1);
  expect(el.label).toBe('B');
  const host = document.createElement('div');
  const feed = createIconButtonFeed(host);
  expect(feed.update([{ label: 'a' }, { label: 'b' }])).toBe(2);
  expect(feed.update([{ label: 'a' }, { label: 'c' }])).toBe(1);
  feed.paused = true;
  expect(feed.update([{ label: 'z' }])).toBe(0);
  feed.paused = false;
  feed.update([{ label: 'a' }]);
  expect(host.children).toHaveLength(1);
});

test('budget, summaries, cycles and many instances', () => {
  expect(frameBudget([10, 20, 12]).overBudget).toBe(1);
  expect(frameBudget([]).ok).toBe(true);
  const models = Array.from({ length: 10 }, (_, i) => ({ label: `i${i}` }));
  expect(summarizeIconButtonModels(models, 4)).toMatchObject({
    summarised: 6,
    exact: false,
  });
  expect(summarizeIconButtonModels([], 4).exact).toBe(true);
  expect(summarizeIconButtonModels(models, Number.NaN).shown).toHaveLength(0);
  const host = document.createElement('div');
  expect(runMountCycles(host, 25)).toEqual({
    cycles: 25,
    leftoverNodes: 0,
    leftoverListeners: 0,
  });
  const seen: Element[] = [];
  const r = mountManyIconButtons(host, 30, { observe: (e) => seen.push(e) });
  expect(r.mounted).toBe(30);
  expect(seen).toHaveLength(30);
});

test('a failing callback becomes an error state and retry works', async () => {
  const el = await add();
  const events = vi.fn();
  el.addEventListener('war-icon-button-error', events);
  const guard = guardIconButton(el);
  let broken = true;
  const fn = (): string => {
    if (broken) throw new Error('boom');
    return 'ok';
  };
  expect(guard.run(fn)).toBeUndefined();
  expect(el.getAttribute('data-error')).toBe('boom');
  expect(events).toHaveBeenCalledTimes(1);
  broken = false;
  expect(guard.retry()).toBe(true);
  expect(el.hasAttribute('data-error')).toBe(false);
  expect(guard.failures).toBe(1);
});

test('data states cover empty, loading and invalid values', () => {
  expect(resolveIconButtonData(null).state).toBe('empty');
  expect(resolveIconButtonData({}, true).state).toBe('loading');
  expect(resolveIconButtonData(Number.NaN).state).toBe('invalid');
  expect(resolveIconButtonData({ label: '  ' }).state).toBe('invalid');
  expect(
    resolveIconButtonData({ label: 'Ok', toggle: true }).model,
  ).toMatchObject({ toggle: true });
});

test('size, snapshot, clock and diagnostics', async () => {
  expect(iconButtonSizeForWidth(0)).toBe('hidden');
  expect(iconButtonSizeForWidth(100)).toBe('sm');
  expect(iconButtonSizeForWidth(1000)).toBe('lg');
  const el = await add({ label: 'Snap', icon: 'star' });
  const snap = snapshotIconButton(el);
  expect(snap.parts).toContain('base');
  expect(snap.label).toBe('Snap');
  const clock = createIconButtonClock(100);
  const order: number[] = [];
  clock.setTimeout(() => order.push(2), 20);
  const id = clock.setTimeout(() => order.push(9), 5);
  clock.setTimeout(() => order.push(1), 10);
  clock.clear(id);
  clock.advance(50);
  expect(order).toEqual([1, 2]);
  expect(clock.now()).toBe(150);
  const d = createIconButtonDiagnostics();
  expect(d.time('a', () => 1)).toBe(1);
  expect(d.entries).toHaveLength(0);
  d.enabled = true;
  d.time('a', () => 1);
  expect(d.entries).toHaveLength(1);
});
