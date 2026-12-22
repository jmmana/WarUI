import { expect, it, vi } from 'vitest';
import {
  getRatingProviderValues,
  syncUiConfig,
} from '../../base/ui-config-providers.js';
import { WarResizableBox } from './war-resizable-box.js';

it('applies an i18n set before the definition, and the next one too', async () => {
  const config = document.createElement('war-ui-config') as HTMLElement & {
    i18n?: Record<string, string>;
  };
  config.i18n = { greeting: 'one' };
  document.body.append(config);
  expect(customElements.get('war-ui-config')).toBeUndefined();
  const box = new WarResizableBox();
  config.append(box);
  await box.updateComplete;
  expect(Object.keys(config)).not.toContain('i18n');
  expect(getRatingProviderValues(box).i18n).toEqual({ greeting: 'one' });
  const changed = vi.fn();
  const stop = syncUiConfig(changed);
  config.i18n = { greeting: 'two' };
  expect(changed).toHaveBeenCalled();
  expect(getRatingProviderValues(box).i18n).toEqual({ greeting: 'two' });
  stop();
  config.remove();
});
