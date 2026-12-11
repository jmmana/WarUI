import { afterEach, describe, expect, it } from 'vitest';
import { $, create, settle } from './select-test-kit.js';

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
