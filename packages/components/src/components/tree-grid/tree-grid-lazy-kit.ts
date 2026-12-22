import { WarTreeGrid } from './war-tree-grid.js';

const original = WarTreeGrid.features;

/** Puts a fresh, not yet loaded copy of a feature whose arrival the test controls. */
export function createHeldTreeFeature(name: keyof typeof original): {
  release: () => Promise<void>;
  fail: () => Promise<void>;
  isRequested: () => boolean;
} {
  const feature = original[name];
  let release!: (module: object) => void;
  let fail!: (error: Error) => void;
  let arrival: Promise<object> | undefined;
  WarTreeGrid.features = {
    ...original,
    [name]: {
      ...feature,
      load: () =>
        (arrival = new Promise<object>((resolve, reject) => {
          release = resolve;
          fail = reject;
        })),
    },
  };
  const settle = async (): Promise<void> => {
    await arrival?.catch(() => undefined);
    await new Promise((resolve) => setTimeout(resolve));
  };
  return {
    isRequested: () => !!arrival,
    async release() {
      release(await feature.load());
      await settle();
    },
    async fail() {
      fail(new Error('offline'));
      await settle();
    },
  };
}

/** Restores the real feature table. */
export function setOriginalTreeFeatures(): void {
  WarTreeGrid.features = original;
}
