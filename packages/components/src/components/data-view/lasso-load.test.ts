import { afterEach, expect, test, vi } from 'vitest';
import { WarDataView } from './war-data-view.js';
import {
  createView,
  emitDrag,
  getItems,
  getKeys,
} from './lasso-test-fixture.js';

const feature = WarDataView.features.lasso;
const load = feature.load;
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

// The failed load runs first: a module that loaded once stays loaded.
test('a list whose lasso code cannot load still shows and selects', async () => {
  vi.spyOn(feature, 'load').mockRejectedValue(new Error('offline'));
  const element = createView();
  await settle();
  emitDrag(element, 15, 45);
  expect(getKeys(element)).toEqual([]);
  element.toggleSelection(1);
  expect(getKeys(element)).toEqual([1]);
});

test('an element removed before the code arrives listens to nothing', async () => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(load));
  const element = createView();
  await settle();
  expect(getItems(element)).not.toBeNull();
  element.remove();
  const added = vi.spyOn(element.renderRoot, 'addEventListener');
  release();
  await settle();
  expect(added.mock.calls.filter(([type]) => type === 'pointerdown')).toEqual(
    [],
  );
});

test('code that arrives late starts listening', async () => {
  const element = createView({ lassoSelection: false });
  await element.updateComplete;
  element.lassoSelection = true;
  await settle();
  emitDrag(element, 15, 45);
  expect(getKeys(element)).toEqual([1, 2]);
});
