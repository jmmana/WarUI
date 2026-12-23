// @vitest-environment happy-dom
// The bars' code arrives late: it mounts on the grid still on screen, never on one that left.
import { afterEach, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

const gate = vi.hoisted(() => {
  let release = (): void => {};
  const held = new Promise<void>((done) => (release = done));
  return { held, release: () => release() };
});
vi.mock('./element-chrome.js', async (original) => {
  await gate.held;
  return original();
});

type Row = { id: number; name: string };
defineWarGrid();
afterEach(() => document.body.replaceChildren());

function createGridElement(): WarGridElement<Row> {
  const element = document.createElement('war-grid') as WarGridElement<Row>;
  element.columns = [{ id: 'name', field: 'name', header: 'Name' }];
  element.rowData = [{ id: 1, name: 'Ada' }];
  element.toolbar = { search: true };
  element.statusBar = true;
  document.body.append(element);
  return element;
}

it('shows the rows at once and adds the bars when their code arrives', async () => {
  const removed = createGridElement();
  const kept = createGridElement();
  removed.remove();
  expect(kept.querySelector('[role=gridcell]')?.textContent).toContain('Ada');
  expect(kept.querySelector('.wg-toolbar')).toBeNull();
  gate.release();
  await vi.waitFor(() => expect(kept.querySelector('.wg-toolbar')).not.toBeNull());
  await vi.dynamicImportSettled();
  expect(kept.querySelectorAll('.wg-toolbar')).toHaveLength(1);
  expect(kept.querySelectorAll('.wg-status')).toHaveLength(1);
  expect(removed.querySelector('.wg-toolbar')).toBeNull();
});
