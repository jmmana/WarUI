import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F17',
  title: 'Unstyled mode',
  expected:
    'Unstyled shows bare structure, gradients and handle positions still work, and the sample stylesheet re-skins it.',
  controls: [
    check('unstyled', 'unstyled', true),
    check('gradients', 'keepGradients', true),
    check('sheet', 'sample stylesheet', false),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.unstyled = v.unstyled
      ? { keepGradients: Boolean(v.gradients) }
      : undefined;
    e.styleSheets = v.sheet
      ? ['.panel{border:2px solid;padding:8px}.thumb{border-radius:2px}']
      : undefined;
    void e.updateComplete.then(() =>
      log(`data-war-unstyled=${e.getAttribute('data-war-unstyled') ?? 'off'}`),
    );
  },
});
