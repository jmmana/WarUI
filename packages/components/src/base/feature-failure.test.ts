import { describe, expect, it, vi } from 'vitest';
import * as features from './features.js';
import { hasFeatureFailed } from './feature-failure.js';

describe('hasFeatureFailed', () => {
  it('starts one wait per host and feature', async () => {
    const waits = vi.spyOn(features, 'featuresLoading').mockReturnValue(undefined);
    vi.spyOn(features, 'featureModule').mockReturnValue(undefined);
    const host = Object.assign(document.createElement('div'), {
      requestUpdate: vi.fn(),
    });
    for (let render = 0; render < 5; render++) hasFeatureFailed(host, 'one');
    await new Promise((done) => setTimeout(done, 0));
    // The wait asks twice; five renders must not ask ten times.
    expect(waits).toHaveBeenCalledTimes(2);
    expect(host.requestUpdate).toHaveBeenCalledTimes(1);
    expect(hasFeatureFailed(host, 'one')).toBe(true);
    vi.restoreAllMocks();
  });
});
