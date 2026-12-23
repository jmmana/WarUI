import { afterEach, expect, test, vi } from 'vitest';
// The component entry only, as an app loads it: no `./exports.js` here.
import { WarDataView } from './war-data-view.js';

const feature = WarDataView.features.localGroups;

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

function make(virtualize: boolean): WarDataView {
  const element = document.createElement('war-data-view') as unknown as WarDataView;
  element.keyField = 'id';
  element.virtualize = virtualize;
  element.data = [
    { id: 1, team: 'a' },
    { id: 2, team: 'b' },
    { id: 3, team: 'a' },
  ];
  element.groupBy = 'team';
  document.body.append(element);
  return element;
}
const count = (element: WarDataView, selector: string) =>
  element.shadowRoot!.querySelectorAll(selector).length;

// The failed and the late load run first: a module that loaded once stays loaded.
test('rows show ungrouped when the grouping code cannot load', async () => {
  vi.spyOn(feature, 'load').mockImplementation(() => Promise.reject(new Error('offline')));
  const element = make(false);
  await vi.waitFor(() => expect(count(element, '[data-war-row]')).toBe(3));
  expect(count(element, '[part="group"]')).toBe(0);
  expect(element.getGroups()).toEqual([]);
});

test('rows show ungrouped while the grouping code is on its way, then grouped', async () => {
  const real = feature.load;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(real));
  const element = make(false);
  await vi.waitFor(() => expect(count(element, '[data-war-row]')).toBe(3));
  expect(count(element, '[part="group"]')).toBe(0);
  release();
  await vi.waitFor(() => expect(count(element, '[part="group"]')).toBe(2));
});

test.each([false, true])(
  'groupBy groups with the component entry alone (virtualize %s)',
  async (virtualize) => {
    const element = make(virtualize);
    await vi.waitFor(() => expect(count(element, '[part="group-header"]')).toBe(2));
    expect(element.getGroups().map((group) => [group.key, group.count])).toEqual([
      ['a', 2],
      ['b', 1],
    ]);
    expect(count(element, '[data-war-row]')).toBe(3);
    element.shadowRoot!.querySelector<HTMLButtonElement>('[part="group-header"] button')!.click();
    await vi.waitFor(() => expect(count(element, '[data-war-row]')).toBe(1));
  },
);
