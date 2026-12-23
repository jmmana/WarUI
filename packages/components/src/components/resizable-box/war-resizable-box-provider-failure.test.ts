import { expect, it } from 'vitest';
import { WarResizableBox } from './war-resizable-box.js';

it('keeps the values read at connect when the config element fails to load', async () => {
  WarResizableBox.features.provider.load = () =>
    Promise.reject(new Error('offline'));
  const config = document.createElement('war-ui-config');
  config.setAttribute('density', 'compact');
  document.body.append(config);
  const box = new WarResizableBox();
  config.append(box);
  await box.updateComplete;
  expect(customElements.get('war-ui-config')).toBeUndefined();
  expect(box.density).toBe('compact');
  expect(box.shadowRoot!.querySelector('[part~="content"]')).not.toBeNull();
  config.remove();
});
