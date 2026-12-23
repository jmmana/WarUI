// @vitest-environment happy-dom
// The panels and the palette download when first opened: late arrival fills what is still open.
import { afterEach, expect, it, vi } from 'vitest';
import { defineWarGrid, type WarGridElement } from './element.js';

const gate = vi.hoisted(() => {
  let release = (): void => {};
  const held = new Promise<void>((done) => (release = done));
  return { held, release: () => release() };
});
vi.mock('./workspace-panels.js', async (original) => {
  await gate.held;
  return original();
});
vi.mock('./workspace-palette.js', async (original) => {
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
  element.sideBar = true;
  element.commandPalette = true;
  document.body.append(element);
  return element;
}

it('opens at once, fills when the code arrives and skips what was closed or removed', async () => {
  const removed = createGridElement();
  removed.openCommandPalette();
  removed.remove();
  const element = createGridElement();
  expect(element.openToolPanel('columns')).toBe(true);
  const panel = () => element.querySelector('[role=tabpanel]')!;
  expect(panel().querySelector('input')).toBeNull();
  element.openCommandPalette();
  element.openCommandPalette();
  gate.release();
  await vi.waitFor(() => expect(panel().querySelector('input')).not.toBeNull());
  await vi.waitFor(() => expect(element.querySelector('[role=dialog]')).not.toBeNull());
  expect(element.querySelectorAll('[role=dialog]')).toHaveLength(1);
  expect(removed.querySelector('[role=dialog]')).toBeNull();
});
