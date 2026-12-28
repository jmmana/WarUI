import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-tabs.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('WarTabs invalid tab date', () => {
  it.each([false, true])(
    'is reported and ends the line (relative: %s)',
    async (relativeDates) => {
      const onError = vi.fn();
      document.addEventListener('war-error', onError, { once: true });
      const tabs = document.createElement('war-tabs');
      Object.assign(tabs, {
        relativeDates,
        items: [{ value: 'a', label: 'A', date: 'nope', amount: 10 }],
      });
      document.body.append(tabs);
      await vi.waitFor(() => expect(onError).toHaveBeenCalled());
      const [event] = onError.mock.calls[0] as [
        CustomEvent<{ source: string }>,
      ];
      expect(event.detail.source).toBe('format');
      expect(tabs.shadowRoot!.textContent).not.toContain('10');
    },
  );
});
