import { composeValidators, validators } from '@warlockcode/warui';
import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F11',
  title: 'WarForm integration',
  expected:
    'Validators compose in order, report localizable messages and clear on reset.',
  controls: [
    check('required', 'required', true),
    check('noAlpha', 'noAlpha', true),
    textControl('against', 'minContrast against', '#ffffff'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    const check = composeValidators(
      ...[
        v.required && validators.required(),
        v.noAlpha && validators.noAlpha(),
        validators.minContrast(String(v.against)),
      ].filter((x) => typeof x === 'function'),
    );
    const show = () => {
      const r = check(e.currentValue);
      log(r.valid ? 'valid' : `${r.code}: ${r.message}`);
    };
    e.addEventListener('valueChange', show);
    show();
  },
});
