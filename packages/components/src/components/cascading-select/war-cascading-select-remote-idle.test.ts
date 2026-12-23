/** `whenIdle` waits for a remote search that has not answered. */
import { afterEach, expect, it, vi } from 'vitest';
import { cascadingSelectMake as make } from './cascading-test-kit.js';
import { branch, kids } from './war-cascading-select-load-kit.js';

afterEach(() => document.body.replaceChildren());

it('stays pending until the server answers', async () => {
  let answer: (found: typeof kids) => void = () => {};
  const remoteSearch = vi.fn(
    () => new Promise<typeof kids>((resolve) => (answer = resolve)),
  );
  const el = await make({ remoteSearch, searchDelay: 0 }, branch);
  el.search('chi');
  await vi.waitFor(() => expect(remoteSearch).toHaveBeenCalledTimes(1));
  let idle = false;
  const done = el.whenIdle().then(() => (idle = true));
  el.requestUpdate();
  await el.updateComplete;
  expect(idle).toBe(false);
  answer(kids);
  await done;
  expect(idle).toBe(true);
});
