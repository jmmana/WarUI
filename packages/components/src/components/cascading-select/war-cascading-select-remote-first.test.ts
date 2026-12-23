/** First remote search, with the code still to be fetched. */
import { afterEach, expect, it, vi } from 'vitest';
import { cascadingSelectMake as make } from './cascading-test-kit.js';
import { branch, kids } from './war-cascading-select-load-kit.js';

afterEach(() => document.body.replaceChildren());

it('asks the server and becomes idle', async () => {
  const remoteSearch = vi.fn(() => Promise.resolve(kids));
  const el = await make({ remoteSearch, searchDelay: 0 }, branch);
  el.search('chi');
  await vi.waitFor(() => expect(remoteSearch).toHaveBeenCalledTimes(1));
  await el.whenIdle();
});
