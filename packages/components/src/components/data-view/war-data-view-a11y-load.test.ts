import { afterEach, expect, test, vi } from 'vitest';
// The component entry only, as an app loads it: no `./exports.js` here.
import { WarDataView } from './war-data-view.js';

const feature = WarDataView.features.a11y;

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
const role = (element: WarDataView) =>
  element.shadowRoot!.querySelector('[data-war-container]')!.getAttribute('role');

// The failed and the late load run first: a module that loaded once stays loaded.
test('rows show when the accessibility code cannot load', async () => {
  vi.spyOn(feature, 'load').mockImplementation(() => Promise.reject(new Error('offline')));
  const element = make((view) => (view.a11yRole = 'list'));
  await vi.waitFor(() => expect(rows(element)).toHaveLength(3));
  expect(role(element)).toBe('grid');
});

test('the first draw waits for the roles, and a call made meanwhile runs', async () => {
  const real = feature.load;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(real));
  const element = make((view) => (view.a11yRole = 'list'));
  await new Promise((resolve) => setTimeout(resolve, 30));
  expect(rows(element)).toHaveLength(0);
  const moved = element.focusIndex(1);
  release();
  await moved;
  await element.updateComplete;
  expect(role(element)).toBe('list');
});

test('roles, announcements and focus work with the component entry alone', async () => {
  const element = make((view) => (view.a11y = {}));
  await element.updateComplete;
  expect(element.getResolvedRole()).toBe('listbox');
  element.announce('Saved');
  expect(element.focusItem(2)).toBe(true);
  await vi.waitFor(() => expect(element.shadowRoot!.textContent).toContain('Saved'));
  expect(element.shadowRoot!.activeElement?.getAttribute('data-key')).toBe('2');
});

test('a plain list downloads no accessibility code', async () => {
  const load = vi.spyOn(feature, 'load');
  const element = make();
  await element.updateComplete;
  expect(load).not.toHaveBeenCalled();
});
