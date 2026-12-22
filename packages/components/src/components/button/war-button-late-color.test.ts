import { expect, it, vi } from 'vitest';
import { loadFeatureIndex } from '../../base/features.js';
import { features } from './feature-index.js';
import { WarButton } from './war-button.js';

it('resolves updateComplete after a part that another part asked for', async () => {
  await loadFeatureIndex(WarButton);
  const el = new WarButton();
  el.variant = 'outlined';
  document.body.append(el);
  await el.updateComplete;
  const color = features.color!;
  const real = color.load.bind(color);
  let loaded = false;
  vi.spyOn(color, 'load').mockImplementation(async () => {
    await new Promise((done) => setTimeout(done, 20));
    const module = await real();
    loaded = true;
    return module;
  });
  el.variant = 'gradient';
  await el.updateComplete;
  expect(loaded).toBe(true);
  el.remove();
});
