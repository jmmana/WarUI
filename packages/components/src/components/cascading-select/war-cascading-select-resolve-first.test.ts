/** First value lookup, with the code still to be fetched. */
import { afterEach, expect, it, vi } from 'vitest';
import { cascadingSelectMake as make } from './cascading-test-kit.js';
import { branch } from './war-cascading-select-load-kit.js';

afterEach(() => document.body.replaceChildren());

it('resolves a value that is not in the options and becomes idle', async () => {
  const resolveValue = vi.fn(() => Promise.resolve(['a']));
  const el = await make({ resolveValue }, branch);
  el.value = 'zz';
  await vi.waitFor(() => expect(resolveValue).toHaveBeenCalledWith('zz'));
  await el.whenIdle();
});
