import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F20',
  title: 'CSS Modules compatibility',
  expected:
    'Module classes apply through classNames and override the defaults without important; state selectors work.',
  controls: [
    check('module', 'module stylesheet', true),
    choice('scheme', 'colorScheme', 'light', ['light', 'dark']),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.colorScheme = v.scheme as typeof e.colorScheme;
    e.classNames = { root: 'picker_root_x1', areaHandle: 'picker_handle_x1' };
    e.styleSheets = v.module
      ? [
          '.picker_root_x1{border-radius:12px}:host([data-dragging]) .picker_handle_x1{outline:2px solid}',
        ]
      : undefined;
    void e.updateComplete.then(() =>
      log(`classes: ${e.shadowRoot?.querySelector('.panel')?.className ?? ''}`),
    );
  },
});
