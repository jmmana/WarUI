/** The loading code fails: `loaderror`, nothing stays pending, a retry works. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarCascadingSelect } from './war-cascading-select.js';
import { cascadingSelectMake as make } from './cascading-test-kit.js';
import { branch, kids } from './war-cascading-select-load-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const fail = () =>
  vi
    .spyOn(WarCascadingSelect.features.loadData, 'load')
    .mockRejectedValue(new Error('offline'));

function listen(el: Element): unknown[] {
  const errors: unknown[] = [];
  el.addEventListener('war-loaderror', (event) => errors.push(event));
  return errors;
}

// The failing cases run first: once the code arrives it stays for the file.
it('ends a remote search and a value lookup, then loads on retry', async () => {
  fail();
  const remoteSearch = vi.fn(() => Promise.resolve(kids));
  const search = await make({ remoteSearch, searchDelay: 0 }, branch);
  const searchErrors = listen(search);
  search.search('chi');
  await vi.waitFor(() => expect(searchErrors).toHaveLength(1));
  await search.whenIdle();
  expect(remoteSearch).not.toHaveBeenCalled();

  const resolveValue = vi.fn(() => Promise.resolve(['a']));
  const lookup = await make({ resolveValue }, branch);
  const lookupErrors = listen(lookup);
  lookup.value = 'zz';
  await vi.waitFor(() => expect(lookupErrors).toHaveLength(1));
  await lookup.whenIdle();

  const loadData = vi.fn(() => Promise.resolve(kids));
  const el = await make({ loadData }, branch);
  const errors = listen(el);
  await el.expandTo(['a']);
  await el.whenIdle();
  expect(errors.length).toBeGreaterThan(0);
  expect(loadData).not.toHaveBeenCalled();

  vi.restoreAllMocks();
  el.retry();
  await el.whenIdle();
  expect(loadData).toHaveBeenCalledTimes(1);
  expect(el.loadedCount).toBe(1);
});
