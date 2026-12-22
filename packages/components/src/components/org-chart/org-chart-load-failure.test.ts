import { afterEach, expect, test, vi } from 'vitest';
import { WarOrgChart } from './war-org-chart.js';

const editing = WarOrgChart.features.editing;
const real = editing.load;

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

function make() {
  const el = document.createElement('war-org-chart');
  el.data = [{ id: 'a', name: 'Ada' }];
  el.inlineEdit = true;
  document.body.append(el);
  (el as unknown as { performUpdate(): void }).performUpdate();
  return el;
}
const editingKey = (el: WarOrgChart) => (el as unknown as { editing: string }).editing;

// The failed load runs first: a module that loaded once stays loaded.
test('startEdit does not stay editing when its code cannot load', async () => {
  vi.spyOn(editing, 'load').mockImplementation(() => Promise.reject(new Error('offline')));
  const el = make();
  el.startEdit('a');
  await vi.waitFor(() => expect(editingKey(el)).toBe(''));
  expect(el.shadowRoot!.querySelector('.inline-edit')).toBeNull();
});

test('a delayed editor appears focused', async () => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(editing, 'load').mockImplementation(() => gate.then(real));
  const el = make();
  el.startEdit('a');
  await new Promise((resolve) => setTimeout(resolve, 10));
  expect(el.shadowRoot!.querySelector('.inline-edit')).toBeNull();
  release();
  await vi.waitFor(() => expect(el.shadowRoot!.activeElement?.className).toBe('inline-edit'));
});
