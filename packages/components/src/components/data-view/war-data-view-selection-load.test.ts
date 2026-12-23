import { afterEach, expect, test, vi } from 'vitest';
// The component entry only, as an app loads it: no `./exports.js` here.
import { WarDataView } from './war-data-view.js';

const feature = WarDataView.features.selection;

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

function make(set: (element: WarDataView) => void = () => undefined): WarDataView {
  const element = document.createElement('war-data-view') as unknown as WarDataView;
  element.keyField = 'id';
  element.data = [{ id: 1 }, { id: 2 }, { id: 3 }];
  set(element);
  document.body.append(element);
  return element;
}
const rows = (element: WarDataView) =>
  [...element.shadowRoot!.querySelectorAll<HTMLElement>('[data-war-row]')];
const settle = () => new Promise((resolve) => setTimeout(resolve, 30));
function delay(): () => void {
  const real = feature.load;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(real));
  return release;
}

// Reading first, while the module is not loaded yet.
test('reading the selection of a plain list downloads nothing', async () => {
  const load = vi.spyOn(feature, 'load');
  const element = make((view) => (view.selectedKeys = [2]));
  await element.updateComplete;
  expect(element.isSelected(2)).toBe(true);
  expect(element.isSelected(1)).toBe(false);
  expect(element.selectAllState).toBe('none');
  expect(element.getSelection()).toBeUndefined();
  expect(element.getSelectionModel()).toBeUndefined();
  expect(element.anchorKey).toBeUndefined();
  await settle();
  expect(load).not.toHaveBeenCalled();
});

// The failed and the late loads run first: a module that loaded once stays loaded.
test('rows show and take focus when the selection code cannot load', async () => {
  vi.spyOn(feature, 'load').mockImplementation(() => Promise.reject(new Error('offline')));
  const element = make((view) => (view.selectionOptions = {}));
  await vi.waitFor(() => expect(rows(element)).toHaveLength(3));
  rows(element)[0]!.click();
  await settle();
  expect(element.selectedKeys).toEqual([]);
  expect(element.shadowRoot!.querySelector('input[type="checkbox"]')).toBeNull();
});

test('a click, a key and a call made while the code is on its way are not lost', async () => {
  const element = make();
  await element.updateComplete;
  const release = delay();
  element.selectionOptions = {};
  await settle();
  rows(element)[0]!.click();
  rows(element)[1]!.dispatchEvent(
    new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }),
  );
  expect(element.selectedKeys).toEqual([]);
  release();
  await vi.waitFor(() => expect(element.selectedKeys).toHaveLength(1));
  await element.updateComplete;
  expect(rows(element).filter((row) => row.getAttribute('aria-selected') === 'true')).toHaveLength(1);
});

test.each([
  ['a click selects', 1],
  ['shift extends', 3],
])('%s with the component entry alone', async (_name, count) => {
  const element = make((view) => (view.selectionOptions = {}));
  await element.updateComplete;
  rows(element)[0]!.click();
  if (count === 3) rows(element)[2]!.dispatchEvent(new MouseEvent('click', { shiftKey: true, bubbles: true }));
  await element.updateComplete;
  expect(element.selectedKeys).toHaveLength(count);
});

test('selectAll, isSelected, Ctrl+A and Escape work with the component entry alone', async () => {
  const element = make((view) => (view.selectionOptions = {}));
  await element.updateComplete;
  element.selectAll();
  expect(element.selectedKeys).toEqual([1, 2, 3]);
  expect(element.isSelected(2)).toBe(true);
  const key = (name: string, ctrlKey = false) =>
    rows(element)[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: name, ctrlKey, bubbles: true, cancelable: true }),
    );
  key('Escape');
  expect(element.selectedKeys).toEqual([]);
  key('a', true);
  expect(element.selectedKeys).toHaveLength(3);
});

test('a checkbox list draws its checkboxes on the first draw, with the defaults checked', async () => {
  const element = make((view) => {
    view.selectionMode = 'checkbox';
    view.selectionOptions = { defaultSelectedKeys: [2] };
  });
  await element.updateComplete;
  const boxes = [...element.shadowRoot!.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
  expect(boxes.length).toBeGreaterThanOrEqual(3);
  expect(element.selectedKeys).toEqual([2]);
});

test('a plain list downloads no selection code', async () => {
  const load = vi.spyOn(feature, 'load');
  const element = make();
  await element.updateComplete;
  rows(element)[0]!.click();
  await settle();
  expect(load).not.toHaveBeenCalled();
});

test('a group checkbox is drawn and selects its rows without selectionOptions', async () => {
  const element = make((view) => {
    view.data = [
      { id: 1, team: 'a' },
      { id: 2, team: 'a' },
      { id: 3, team: 'b' },
    ];
    view.groupBy = 'team';
    view.groupOptions = { groupSelectable: true };
  });
  await element.updateComplete;
  element.shadowRoot!.querySelector<HTMLInputElement>('[part="group-checkbox"]')!.click();
  await element.updateComplete;
  expect(element.selectedKeys).toEqual([1, 2]);
});
