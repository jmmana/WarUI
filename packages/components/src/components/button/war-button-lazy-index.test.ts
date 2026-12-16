import { expect, test, vi } from 'vitest';
import { loadFeature } from '../../base/features.js';
import { WarButton } from './war-button.js';

if (!('attachInternals' in HTMLElement.prototype))
  Object.defineProperty(HTMLElement.prototype, 'attachInternals', {
    value: () => ({ setFormValue() {}, setValidity() {} }),
  });
if (!customElements.get('war-button'))
  customElements.define('war-button', WarButton);

test('a plain button does not download the feature index; a used feature does', async () => {
  const load = vi.spyOn(WarButton, 'featureIndex');
  const plain = document.createElement('war-button') as WarButton;
  document.body.append(plain);
  await plain.updateComplete;
  expect(load).not.toHaveBeenCalled();
  const sized = document.createElement('war-button') as WarButton;
  sized.setAttribute('size', 'lg');
  document.body.append(sized);
  await sized.updateComplete;
  expect(load).toHaveBeenCalledTimes(1);
  expect(Object.keys(WarButton.features!).length).toBeGreaterThan(50);
});

test('loadFeature loads the index on demand', async () => {
  const el = document.createElement('war-button') as WarButton;
  expect(await loadFeature(el as never, 'size')).toBeTruthy();
});
