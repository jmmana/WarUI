import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';
import { registerColorPickerTheme } from '@warlockcode/warui';

export default colorpickerExample({
  id: 'COLO-A10-F16',
  title: 'Scoped and nested themes',
  expected:
    'Each scope applies its named theme, inner scopes override outer tokens, and unset tokens are inherited.',
  controls: [
    choice('outer', 'outer theme', 'docs-calm', ['docs-calm', 'docs-bold']),
    choice('inner', 'inner theme', 'docs-bold', ['docs-calm', 'docs-bold']),
  ],
  setup(e, v, log) {
    registerColorPickerTheme('docs-calm', { radius: '4px', gap: '8px' });
    registerColorPickerTheme('docs-bold', { radius: '16px' });
    e.panels = ['area', 'hue'];
    const outer = e.parentElement;
    outer?.setAttribute('data-war-theme', String(v.outer));
    e.setAttribute('data-war-theme', String(v.inner));
    e.theme = String(v.inner);
    void e.updateComplete.then(() =>
      log(
        `radius ${e.style.getPropertyValue('--war-cp-radius')}, gap ${e.style.getPropertyValue('--war-cp-gap')}`,
      ),
    );
  },
});
