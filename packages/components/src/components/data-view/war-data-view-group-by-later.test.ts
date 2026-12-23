import { afterEach, expect, test, vi } from 'vitest';
// The component entry only; a separate file, so the grouping code is not loaded yet.
import { WarDataView } from './war-data-view.js';

const feature = WarDataView.features.localGroups;

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

test('groupBy set on a list on screen keeps the old rows until the groups are ready', async () => {
  const real = feature.load;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(real));
  const element = document.createElement('war-data-view') as unknown as WarDataView;
  element.keyField = 'id';
  element.data = [
    { id: 1, team: 'a' },
    { id: 2, team: 'b' },
    { id: 3, team: 'a' },
  ];
  document.body.append(element);
  await element.updateComplete;
  const read = (): string =>
    [...element.shadowRoot!.querySelectorAll('[part="group-header"],[data-war-row]')]
      .map((node) => node.getAttribute('data-key'))
      .join(' ');
  const draws = [read()];
  new MutationObserver(() => {
    if (read() !== draws.at(-1)) draws.push(read());
  }).observe(element.shadowRoot!, { childList: true, subtree: true });
  element.groupBy = 'team';
  await new Promise((resolve) => setTimeout(resolve, 30));
  expect(draws).toEqual(['1 2 3']);
  release();
  await element.updateComplete;
  expect(draws).toEqual(['1 2 3', 'a 1 3 b 2']);
});
