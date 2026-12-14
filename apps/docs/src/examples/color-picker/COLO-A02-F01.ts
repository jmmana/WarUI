import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { choice, check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A02-F01',
  title: 'HEX input and output',
  expected:
    'Typing a short hex expands it. Auto length shortens only lossless colors; long always emits six digits; alpha below one emits eight. Case and prefix update the readout immediately.',
  controls: [
    choice('hexLength', 'hexLength', 'auto', ['auto', 'short', 'long']),
    choice('hexCase', 'hexCase', 'lower', ['lower', 'upper']),
    check('hexPrefix', 'hexPrefix', true),
    { name: 'paste', label: 'Paste a hex string', type: 'text', default: '' },
    {
      name: 'alpha',
      label: 'Alpha',
      type: 'number',
      default: 1,
      min: 0,
      max: 1,
    },
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha', 'inputs'];
    e.showAlpha = true;
    e.inputFormat = 'hex';
    e.hexLength = v.hexLength as typeof e.hexLength;
    e.hexCase = v.hexCase as typeof e.hexCase;
    e.hexPrefix = Boolean(v.hexPrefix);
    const base = String(v.paste).trim() || '#3a7bd5';
    e.value = base;
    if (Number(v.alpha) < 1) e.value = { ...e.getColor(), a: Number(v.alpha) };
    bindReadout(e, log, (el) => `rgba ${JSON.stringify(el.getColor())}`);
  },
});
