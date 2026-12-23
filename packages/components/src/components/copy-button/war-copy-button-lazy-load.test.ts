import { afterEach, expect, test, vi } from 'vitest';
import { WarCopyButton } from './war-copy-button.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test.each(['before', 'after'])(
  'beforeCopy set %s connecting fetches its code without a click',
  async (when) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    // A rejected load stays unloaded, so each case asks again.
    const load = vi
      .spyOn(WarCopyButton.features['beforeCopy'], 'load')
      .mockRejectedValue(new Error('offline'));
    const el = new WarCopyButton();
    if (when === 'before') el.beforeCopy = ({ value }) => value;
    document.body.append(el);
    await el.updateComplete;
    if (when === 'after') el.beforeCopy = ({ value }) => value;
    await vi.waitFor(() => expect(load).toHaveBeenCalled());
  },
);
