import { afterEach, expect, test, vi } from 'vitest';
import {
  createHeldTreeFeature,
  setOriginalTreeFeatures,
} from './tree-grid-lazy-kit.js';
import './war-tree-grid.js';

afterEach(() => {
  document.body.replaceChildren();
  setOriginalTreeFeatures();
  vi.restoreAllMocks();
});

const columns = [{ field: 'name' }, { field: 'code' }];
const editable = [{ field: 'name', editable: true }, { field: 'code' }];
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
  const held = createHeldTreeFeature('menu');
  const el = await make({ contextMenu: true });
  const shown = el.api.showContextMenu('a');
  expect(el.api.isContextMenuOpen()).toBe(false);
  await held.release();
  expect(await shown).toBe(true);
  expect(el.api.isContextMenuOpen()).toBe(true);
});

test('hiding the menu while it loads cancels the opening', async () => {
  const held = createHeldTreeFeature('menu');
  const el = await make({ contextMenu: true });
  const shown = el.api.showContextMenu('a');
  el.api.hideContextMenu();
  await held.release();
  expect(await shown).toBe(false);
  expect(el.api.isContextMenuOpen()).toBe(false);
});

test('a failed menu load reports false and keeps the browser menu', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const held = createHeldTreeFeature('menu');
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

const editor = (el: Element) => el.shadowRoot!.querySelector('.cell input');

test('an edit asked for before the editors arrive opens when they do', async () => {
  const held = createHeldTreeFeature('editing');
  const el = await make({ editMode: 'cell', columns: editable });
  expect(el.startCellEdit('a', 'name')).toBe(true);
  expect(editor(el)).toBeNull();
  await held.release();
  await el.updateComplete;
  expect((editor(el) as HTMLInputElement).value).toBe('Alpha');
});

test('cancelling before the editors arrive drops the queued edit', async () => {
  const held = createHeldTreeFeature('editing');
  const el = await make({ editMode: 'cell', columns: editable });
  el.startCellEdit('a', 'name');
  el.cancelCellEdit();
  await held.release();
  await el.updateComplete;
  expect(editor(el)).toBeNull();
});

test('a failed editor load shows Retry, which opens the queued edit', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const held = createHeldTreeFeature('editing');
  const el = await make({ editMode: 'cell', columns: editable });
  el.shadowRoot!
    .querySelector('.cell[data-field="name"]')!
    .dispatchEvent(
      new MouseEvent('dblclick', { bubbles: true, composed: true }),
    );
  await held.fail();
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(editor(el)).toBeNull();
  expect(el.isDirty()).toBe(false);
  const alert = el.shadowRoot!.querySelector('[data-part-error] [role=alert]');
  expect(alert?.textContent).toContain('Could not load');
  el.shadowRoot!.querySelector<HTMLElement>('[data-retry-part]')!.click();
  await held.release();
  await el.updateComplete;
  expect((editor(el) as HTMLInputElement).value).toBe('Alpha');
  expect(el.shadowRoot!.querySelector('[data-part-error]')).toBeNull();
});

test('menu code is asked for as soon as the menu is enabled', async () => {
  const held = createHeldTreeFeature('menu');
  const el = await make({ contextMenu: true });
  expect(held.isRequested()).toBe(true);
  await held.release();
  el.shadowRoot!.querySelector('.cell')!.dispatchEvent(
    new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      composed: true,
    }),
  );
  expect(el.api.isContextMenuOpen()).toBe(true);
});

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

test('a move made before the drag code arrives can still be undone after', async () => {
  const held = createHeldTreeFeature('drag');
  const el = await make({
    rowDragEnabled: true,
    keyboardMoveEnabled: true,
    data: [...data(), { id: 'b', name: 'Beta', code: 'B' }],
  });
  await el.moveNodes(['b'], 'a', 'before');
  expect(el.enterMoveMode('a')).toBe(true);
  await held.release();
  expect(el.undoMove()).toBe(true);
});

test('a failed drag load shows Retry and programmatic moves still work', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const held = createHeldTreeFeature('drag');
  const el = await make({
    rowDragEnabled: true,
    data: [...data(), { id: 'b', name: 'Beta', code: 'B' }],
  });
  await held.fail();
  await tick();
  expect(el.shadowRoot!.querySelector('[data-part-error]')).not.toBeNull();
  expect((await el.moveNodes(['b'], 'a', 'before')).status).toBe('moved');
  el.shadowRoot!.querySelector<HTMLElement>('[data-retry-part]')!.click();
  await held.release();
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[data-part-error]')).toBeNull();
});

const paged = () => ({
  rowModelType: 'serverPaged',
  data: undefined,
  dataSource: {
    getRoots: () => Promise.resolve({ rows: data(), totalCount: 1 }),
  },
});

test('server rows show as loading until the server code arrives', async () => {
  const held = createHeldTreeFeature('server');
  const el = await make(paged());
  expect(el.shadowRoot!.textContent).toContain('Loading');
  expect(el.shadowRoot!.textContent).not.toContain('No data');
  await held.release();
  await el.updateComplete;
  await tick();
  expect(el.shadowRoot!.textContent).toContain('Alpha');
});

test('a failed server load shows an error, and Retry brings the rows', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const held = createHeldTreeFeature('server');
  const el = await make(paged());
  await held.fail();
  await tick();
  expect(el.shadowRoot!.querySelector('[data-part-error]')).not.toBeNull();
  expect(el.shadowRoot!.textContent).not.toContain('No data');
  el.shadowRoot!.querySelector<HTMLElement>('[data-retry-part]')!.click();
  await held.release();
  await el.updateComplete;
  await tick();
  expect(el.shadowRoot!.textContent).toContain('Alpha');
});

const filtered = {
  columns: [{ field: 'name', filterable: true }],
  columnMenu: true,
};
const openFilter = (el: Element) =>
  el.shadowRoot!.querySelector<HTMLElement>('[data-menu="name"]')!.click();
const panel = (el: Element) => el.shadowRoot!.querySelector('[data-menu-panel]');

test('the filter menu opens when its code arrives', async () => {
  const held = createHeldTreeFeature('columnFilter');
  const el = await make(filtered);
  openFilter(el);
  await tick();
  expect(panel(el)).toBeNull();
  await held.release();
  await el.updateComplete;
  expect(panel(el)).not.toBeNull();
});

test('a failed filter menu load shows Retry, which opens it', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const held = createHeldTreeFeature('columnFilter');
  const el = await make(filtered);
  openFilter(el);
  await held.fail();
  await tick();
  expect(el.shadowRoot!.querySelector('[data-part-error]')).not.toBeNull();
  el.shadowRoot!.querySelector<HTMLElement>('[data-retry-part]')!.click();
  await held.release();
  await el.updateComplete;
  expect(panel(el)).not.toBeNull();
});
