import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import type { WarDataViewItem } from './types.js';
import './war-data-view.js';

function view(): WarDataView {
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  return element;
}
async function mount(element: WarDataView): Promise<void> {
  document.body.append(element);
  await element.updateComplete;
}
const settle = async (element: WarDataView) => {
  await vi.advanceTimersByTimeAsync(0);
  await element.updateComplete;
};
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A01 polling and caching', () => {
  it('DATA-A01-F13 polls with refreshing, waits for slow requests and pauses', async () => {
    vi.useFakeTimers();
    const element = view();
    const load = vi.fn(
      (): Promise<WarDataViewItem[]> =>
        new Promise((resolve) => setTimeout(() => resolve([{ id: 1 }]), 50)),
    );
    const polls = vi.fn();
    element.onPoll = polls;
    element.pollingInterval = 100;
    element.data = load;
    await mount(element);
    await vi.advanceTimersByTimeAsync(50);
    expect(load).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(100);
    expect(polls).toHaveBeenCalledWith(1);
    expect(element.loadState).toBe('refreshing');
    await vi.advanceTimersByTimeAsync(50);
    expect(element.loadState).toBe('loaded');
    element.pausePolling();
    await vi.advanceTimersByTimeAsync(1000);
    expect(load).toHaveBeenCalledTimes(2);
    element.resumePolling();
    await vi.advanceTimersByTimeAsync(100);
    expect(load).toHaveBeenCalledTimes(3);
    element.pollingInterval = 0;
    await vi.advanceTimersByTimeAsync(500);
    expect(load).toHaveBeenCalledTimes(3);
    await settle(element);
  });
  it('DATA-A01-F13 skips polling while the document is hidden', async () => {
    vi.useFakeTimers();
    const element = view();
    const load = vi.fn(() => Promise.resolve([{ id: 1 }]));
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    element.pollingInterval = 100;
    element.data = load;
    await mount(element);
    await vi.advanceTimersByTimeAsync(500);
    expect(load).toHaveBeenCalledTimes(1);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    await vi.advanceTimersByTimeAsync(100);
    expect(load).toHaveBeenCalledTimes(2);
  });
});
