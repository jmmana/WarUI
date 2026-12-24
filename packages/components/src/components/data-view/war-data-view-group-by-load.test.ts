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

/** Every distinct non-empty set of rows and headers the list draws, in order. */
function watch(element: WarDataView): string[] {
  const draws: string[] = [];
  const read = (): void => {
    const draw = [...element.shadowRoot!.querySelectorAll('[part="group-header"],[data-war-row]')]
      .map((node) => node.getAttribute('data-key'))
      .join(' ');
    if (draw && draw !== draws.at(-1)) draws.push(draw);
  };
  new MutationObserver(read).observe(element.shadowRoot!, { childList: true, subtree: true });
  read();
  return draws;
}

function delay(): () => void {
  const real = feature.load;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(real));
  return release;
}
const settle = () => new Promise((resolve) => setTimeout(resolve, 30));

test('a first draw with groupBy waits for the grouping code and draws once', async () => {
  const release = delay();
  const element = make(false);
  const draws = watch(element);
  await settle();
  expect(draws).toEqual([]);
  release();
  await element.updateComplete;
  expect(draws).toEqual(['a 1 3 b 2']);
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
