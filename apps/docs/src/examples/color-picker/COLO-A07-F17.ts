import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F17',
  title: 'Controlled and uncontrolled mode diagnostics',
  expected:
    'Switching a picker between controlled and uncontrolled logs one development warning, and value wins over defaultValue.',
  controls: [check('warnings', 'devWarnings', true)],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.defaultValue = 'hsl(40, 80%, 50%)';
    e.devWarnings = Boolean(v.warnings);
    button('Set value (controlled)', () => {
      e.value = 'hsl(300, 60%, 50%)';
    });
    button('Unset value', () => {
      e.value = undefined;
    });
  },
});
