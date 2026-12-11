import { afterEach, describe, expect, it } from 'vitest';
import { $, create, events, settle } from './select-test-kit.js';

afterEach(() => document.body.replaceChildren());
const items = ['A', 'B', 'C'];

async function key(
  el: Awaited<ReturnType<typeof create>>,
  init: KeyboardEventInit,
) {
  $(el, 'trigger').dispatchEvent(
    new KeyboardEvent('keydown', { bubbles: true, ...init }),
  );
  await settle(el);
}

describe('WarSelect key bindings', () => {
  it('SELE-A12-F22 remaps select-all and reports the map', async () => {
    const el = await create({
      multiple: true,
      options: items,
      keyBindings: { selectAll: 'mod+shift+a', clearAll: '' },
    });
    el.show();
    await settle(el);
    await key(el, { key: 'a', ctrlKey: true });
    expect(el.value).toEqual([]);
    await key(el, { key: 'a', ctrlKey: true, shiftKey: true });
    expect(el.value).toEqual(items);
    expect(el.getKeyBindings().clearAll).toBe('');
    expect(el.getKeyBindings().apply).toBe('mod+Enter');
  });
  it('SELE-A12-F24 mod means Cmd on Apple platforms', async () => {
    const el = await create({
      multiple: true,
      options: items,
      platform: 'mac',
    });
    el.show();
    await settle(el);
    await key(el, { key: 'a', ctrlKey: true });
    expect(el.value).toEqual([]);
    await key(el, { key: 'a', metaKey: true });
    expect(el.value).toEqual(items);
  });
  it('SELE-A12-F24 AltGr characters are not shortcuts', async () => {
    const el = await create({
      multiple: true,
      options: items,
      actionShortcuts: { selectAll: 'mod+alt+ł' },
    });
    el.show();
    await settle(el);
    await key(el, { key: 'ł', ctrlKey: true, altKey: true });
    expect(el.value).toEqual([]);
  });
});

describe('WarSelect pointer selection', () => {
  it('SELE-A13-F21 selects on pointer up and cancels when dragged away', async () => {
    const el = await create({ options: items, selectOn: 'pointerup' });
    el.show();
    await settle(el);
    const rows = el.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]');
    rows[0]!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    rows[1]!.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    expect(el.value).toBeFalsy();
    rows[2]!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    rows[2]!.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    await settle(el);
    expect(el.value).toBe('C');
  });
});

describe('WarSelect local performance and scroll restore', () => {
  it('SELE-A14-F22 reports timings only when instrumented', async () => {
    const el = await create({ options: items, instrument: true });
    const seen = events<{ phase: string; duration: number }>(el, 'war-perf');
    el.show();
    await settle(el);
    expect(seen.length).toBeGreaterThan(0);
    expect(seen[0]!.phase).toBe('view');
    const quiet = await create({ options: items });
    const none = events(quiet, 'war-perf');
    quiet.show();
    await settle(quiet);
    expect(none).toEqual([]);
  });
  it('SELE-A14-F20 restores the scroll position on reopen', async () => {
    const el = await create({ options: items, restoreScroll: true });
    el.show();
    await settle(el);
    const list = el.shadowRoot!.querySelector<HTMLElement>('[part=listbox]')!;
    list.scrollTop = 40;
    el.hide();
    el.show();
    await settle(el);
    await settle(el);
    expect(
      el.shadowRoot!.querySelector<HTMLElement>('[part=listbox]')!.scrollTop,
    ).toBe(40);
  });
});
