/** Aborted while the loading code arrives: nothing runs and idle resolves. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarCascadingSelect } from './war-cascading-select.js';
import { branch, kids, getMounted } from './war-cascading-select-load-kit.js';

afterEach(() => document.body.replaceChildren());

it('resolves idle before the code arrives and never calls loadData', async () => {
  const feature = WarCascadingSelect.features.loadData;
  const load = feature.load;
  let open = () => {};
  const gate = new Promise<void>((resolve) => (open = resolve));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(load));
  const loadData = vi.fn(() => Promise.resolve(kids));
  const el = await getMounted({ loadData }, branch);
  el.loadMore(['a']);
  const idle = el.whenIdle();
  el.cancelPending();
  await idle;
  open();
  await el.updateComplete;
  expect(loadData).not.toHaveBeenCalled();
  await el.expandTo(['a']);
  await el.whenIdle();
  expect(loadData).toHaveBeenCalledTimes(1);
});
