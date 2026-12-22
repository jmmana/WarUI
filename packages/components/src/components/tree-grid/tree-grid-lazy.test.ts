import { afterEach, expect, test, vi } from 'vitest';
import { holdTreeFeature, restoreTreeFeatures } from './tree-grid-lazy-kit.js';
import './war-tree-grid.js';

afterEach(() => {
  document.body.replaceChildren();
  restoreTreeFeatures();
  vi.restoreAllMocks();
});

const columns = [{ field: 'name' }, { field: 'code' }];
const data = () => [{ id: 'a', name: 'Alpha', code: 'A' }];
/** Creates a grid and waits one task, not for the held feature. */
async function make(props: Record<string, unknown>) {
  const el = document.createElement('war-tree-grid');
  Object.assign(el, { columns, data: data() }, props);
  document.body.append(el);
  await new Promise((resolve) => setTimeout(resolve));
  return el;
}

test('a menu asked for before its code arrives opens when it does', async () => {
  const held = holdTreeFeature('menu');
  const el = await make({ contextMenu: true });
  const shown = el.api.showContextMenu('a');
  expect(el.api.isContextMenuOpen()).toBe(false);
  await held.release();
  expect(await shown).toBe(true);
  expect(el.api.isContextMenuOpen()).toBe(true);
});

test('hiding the menu while it loads cancels the opening', async () => {
  const held = holdTreeFeature('menu');
  const el = await make({ contextMenu: true });
  const shown = el.api.showContextMenu('a');
  el.api.hideContextMenu();
  await held.release();
  expect(await shown).toBe(false);
  expect(el.api.isContextMenuOpen()).toBe(false);
});

test('a failed menu load reports false and keeps the browser menu', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const held = holdTreeFeature('menu');
  const el = await make({ contextMenu: true });
  const shown = el.api.showContextMenu('a');
  await held.fail();
  expect(await shown).toBe(false);
  const event = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    composed: true,
  });
  el.shadowRoot!.querySelector('.cell')!.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(false);
});
