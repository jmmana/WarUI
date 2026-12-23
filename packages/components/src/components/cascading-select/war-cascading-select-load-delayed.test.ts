/** The loading code arrives late: a `loadData` set before it still runs. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarCascadingSelect } from './war-cascading-select.js';
import { branch, kids, getMounted } from './war-cascading-select-load-kit.js';

afterEach(() => document.body.replaceChildren());

it('loads once the code is there and then becomes idle', async () => {
  const feature = WarCascadingSelect.features.loadData;
  const load = feature.load;
  let open = () => {};
  const gate = new Promise<void>((resolve) => (open = resolve));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(load));
  const loadData = vi.fn(() => Promise.resolve(kids));
  const el = await getMounted({ loadData }, branch);
  const expanded = el.expandTo(['a']);
  let idle = false;
  const done = el.whenIdle().then(() => (idle = true));
  await Promise.resolve();
  expect(loadData).not.toHaveBeenCalled();
  expect(idle).toBe(false);
  open();
  await Promise.all([expanded, done]);
  expect(loadData).toHaveBeenCalledTimes(1);
  expect(el.loadedCount).toBe(1);
});
