import { afterEach, expect, it, vi } from 'vitest';
import { loadFeatureIndex } from '../../base/features.js';
import { features } from './feature-index.js';
import { WarButton } from './war-button.js';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const announced = () => document.body.textContent ?? '';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

it('announces no badge that was there before its part arrived', async () => {
  await loadFeatureIndex(WarButton);
  const feature = features.badge!;
  const real = feature.load.bind(feature);
  let release!: () => void;
  const gate = new Promise<void>((done) => (release = done));
  vi.spyOn(feature, 'load').mockImplementation(() => gate.then(real));
  const el = new WarButton();
  Object.assign(el, {
    announceChanges: true,
    announceThrottleMs: 0,
    badge: 3,
  });
  document.body.append(el);
  await wait(50);
  release();
  await el.updateComplete;
  await wait(20);
  expect(announced()).not.toContain('3');
  el.badge = 4;
  await el.updateComplete;
  await wait(20);
  expect(announced()).toContain('4');
});
