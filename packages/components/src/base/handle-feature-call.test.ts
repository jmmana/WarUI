import { afterEach, describe, expect, test, vi } from 'vitest';
import { setDevMode } from './dev-warn.js';
import { featureHooks } from './feature-hooks.js';
import { handleFeatureCall } from './handle-feature-call.js';
import * as features from './features.js';

const host = { updateComplete: Promise.resolve(), localName: 'war-test' } as never;

/** Runs a test body with `featureModule` returning the given value, always restoring the hooks. */
async function withModule(value: unknown, body: () => Promise<void> | void): Promise<void> {
  const original = featureHooks.run;
  featureHooks.run = { featureModule: () => value } as unknown as typeof featureHooks.run;
  try {
    await body();
  } finally {
    featureHooks.run = original;
  }
}

afterEach(() => {
  vi.restoreAllMocks();
  setDevMode(false);
});

describe('handleFeatureCall', () => {
  test('runs the task at once when the feature is loaded', async () => {
    const feature = { value: 1 };
    await withModule(feature, () => {
      const task = vi.fn();
      handleFeatureCall(host, 'page', task);
      expect(task).toHaveBeenCalledWith(feature);
    });
  });

  test('runs the task after the feature loads', async () => {
    const feature = { value: 2 };
    await withModule(undefined, async () => {
      vi.spyOn(features, 'loadFeature').mockResolvedValue(feature);
      const task = vi.fn();
      handleFeatureCall(host, 'page', task);
      expect(task).not.toHaveBeenCalled();
      await new Promise((resolve) => setTimeout(resolve));
      expect(task).toHaveBeenCalledWith(feature);
    });
  });

  test('reports a failed load with a development warning and no unhandled rejection', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await withModule(undefined, async () => {
      vi.spyOn(features, 'loadFeature').mockRejectedValue(new Error('offline'));
      const task = vi.fn();
      handleFeatureCall(host, 'page', task);
      await new Promise((resolve) => setTimeout(resolve));
      expect(task).not.toHaveBeenCalled();
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('[war-test] feature "page" call failed: Error: offline'));
    });
  });

  test('reports an error thrown by the task', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await withModule(undefined, async () => {
      vi.spyOn(features, 'loadFeature').mockResolvedValue({});
      handleFeatureCall(host, 'page', () => {
        throw new Error('boom');
      });
      await new Promise((resolve) => setTimeout(resolve));
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('boom'));
    });
  });
});
