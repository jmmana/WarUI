import { afterEach, expect, it, vi } from 'vitest';
import type { WarFeature } from '../../base/features.js';
import { WarAccordion } from './war-accordion.js';

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

/** Makes the first load of the search code fail, then wait for `release`. */
function holdSearch() {
  const feature: WarFeature = WarAccordion.features.search;
  const real = feature.load;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const spy = vi
    .spyOn(feature, 'load')
    .mockRejectedValueOnce(new Error('blocked'))
    .mockImplementation(() => gate.then(real));
  return { spy, release };
}

function create(): WarAccordion {
  const el = document.createElement('war-accordion-list') as WarAccordion;
  el.items = [
    { value: 'a', header: 'Apple' },
    { value: 'b', header: 'Banana' },
  ];
  el.searchable = true;
  document.body.append(el);
  return el;
}

const type = (el: WarAccordion, text: string) => {
  const input = el.shadowRoot!.querySelector('input')!;
  input.value = text;
  input.dispatchEvent(new Event('input'));
};
const hidden = (el: WarAccordion) => el.getItems().map((item) => item.hidden);
const noResults = (el: WarAccordion) =>
  el.shadowRoot!.querySelector('[part=no-results]');

// The order matters: a loaded module stays loaded for the rest of the file.
it('keeps text typed while the search code is late, and asks again after a failed load', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const { spy, release } = holdSearch();
  const changes: unknown[] = [];
  const el = create();
  el.addEventListener('war-filter-change', (event) =>
    changes.push((event as CustomEvent).detail),
  );
  await el.updateComplete;
  await vi.waitFor(() => expect(spy).toHaveBeenCalledTimes(1));

  type(el, 'ban');
  await vi.waitFor(() => expect(spy).toHaveBeenCalledTimes(2));
  expect(el.searchQuery).toBe('ban');
  expect(hidden(el)).toEqual([false, false]);
  expect(noResults(el)).toBeNull();
  el.nextMatch();

  // updateComplete waits for the held load, so nothing here awaits it.
  const removed = create();
  removed.searchQuery = 'apple';
  removed.remove();

  release();
  await vi.waitFor(() => expect(hidden(el)).toEqual([true, false]));
  expect(el.shadowRoot!.querySelector('input')!.value).toBe('ban');
  // The first is the unfiltered pass on connect, which needs no search code.
  expect(changes).toMatchObject([{ ids: ['a', 'b'] }, { ids: ['b'] }]);
});
