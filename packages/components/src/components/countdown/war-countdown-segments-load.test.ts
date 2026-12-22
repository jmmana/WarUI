import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarCountdown } from './war-countdown.js';
import * as segments from './features/segments.js';

const original = WarCountdown.features.segments;

/** Swaps the segments chunk loader; a new feature object counts as not loaded. */
function replaceSegmentsLoader(load: () => Promise<object>): void {
  Object.assign(WarCountdown.features, { segments: { ...original, load } });
}

/** Mounts a countdown that needs the segments chunk. */
function mountUnitsCountdown(): WarCountdown {
  const element = document.createElement<WarCountdown>('war-countdown');
  element.format = 'units';
  element.duration = 90_000;
  document.body.append(element);
  return element;
}

/** The text of the value part, or undefined while nothing is drawn. */
const readValue = (element: WarCountdown): string | undefined =>
  element.shadowRoot?.querySelector('[part="value"]')?.textContent?.trim();

describe('countdown segments chunk', () => {
  afterEach(() => {
    document.body.replaceChildren();
    Object.assign(WarCountdown.features, { segments: original });
  });

  it('shows the plain clock when the chunk fails to load, also while retrying', async () => {
    const load = vi.fn(() => Promise.reject(new Error('offline')));
    replaceSegmentsLoader(load);
    const element = mountUnitsCountdown();
    await vi.waitFor(() => expect(readValue(element)).toMatch(/01:30/));
    load.mockImplementation(() => new Promise<never>(() => {}));
    element.requestUpdate();
    await new Promise((resolve) => setTimeout(resolve));
    expect(load).toHaveBeenCalledTimes(2);
    expect(readValue(element)).toMatch(/01:30/);
  });

  it('stays blank, without flashing the plain clock, while the chunk is delayed', async () => {
    let deliver: (module: object) => void = () => undefined;
    replaceSegmentsLoader(
      () => new Promise<object>((resolve) => (deliver = resolve)),
    );
    const element = mountUnitsCountdown();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(readValue(element)).toBeUndefined();
    deliver(segments);
    await vi.waitFor(() => expect(readValue(element)).toBeDefined());
    expect(readValue(element)).toBe('0:00:01:30');
  });
});
