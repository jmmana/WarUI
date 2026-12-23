import { expect, test, vi } from 'vitest';
import type { WarFeatures } from './features.js';
import { createLazyFeatures, setFeatureDefaults } from './lazy-feature-index.js';
import { WarElement } from './war-element.js';

let arrive: (value: { features: WarFeatures }) => void = () => {};
let fail = true;
const load = vi.fn(() => Promise.resolve({}));
const index = vi.fn(
  () =>
    new Promise<{ features: WarFeatures }>((resolve, reject) => {
      if (fail) reject(new Error('offline'));
      else arrive = resolve;
    }),
);

class LazyProbe extends WarElement {
  static override properties = { label: { type: String } };
  static override features = createLazyFeatures();
  static override featureIndex = index;
  declare label: string;
  constructor() {
    super();
    this.label = '';
    setFeatureDefaults(this);
  }
}
customElements.define('war-lazy-probe', LazyProbe);

test('a failed or slow index load keeps the value and loads the feature later', async () => {
  const probe = new LazyProbe();
  document.body.append(probe);
  await probe.updateComplete;
  expect(index).not.toHaveBeenCalled();

  probe.label = 'first';
  await probe.updateComplete;
  expect(index).toHaveBeenCalledTimes(1);
  expect(load).not.toHaveBeenCalled();

  fail = false;
  probe.label = 'second';
  const done = probe.updateComplete;
  await vi.waitFor(() => expect(index).toHaveBeenCalledTimes(2));
  arrive({ features: { echo: { props: { label: '' }, load } } });
  await done;
  expect(load).toHaveBeenCalledTimes(1);
  expect(probe.label).toBe('second');
});
