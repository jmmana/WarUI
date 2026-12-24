import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-tabs.js';

vi.mock('./features/palette.js', () => {
  throw new Error('offline');
});

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('WarTabs group palette that fails to load', () => {
  it('keeps the grouped tabs usable without colours', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const tabs = document.createElement('war-tabs');
    tabs.items = [
      { value: 'a', label: 'Alpha', group: 'g', content: 'A' },
      { value: 'b', label: 'Beta', group: 'g', content: 'B' },
    ];
    tabs.groups = [{ id: 'g', label: 'Group' }];
    document.body.append(tabs);
    await tabs.updateComplete;
    await vi.waitFor(() => expect(warn).toHaveBeenCalled());
    tabs.select('b');
    await tabs.updateComplete;
    expect(tabs.value).toBe('b');
    expect(tabs.shadowRoot?.querySelectorAll('.tab')).toHaveLength(2);
  });
});
