import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F04',
  title: 'Disabled and read-only',
  expected:
    'Disabled surfaces are dimmed and removed from Tab order (disabled contrast is exempt). Read-only surfaces stay focusable; the text can be selected and copied.',
  controls: [
    check('disabled', 'Disabled'),
    check('readonly', 'Read-only'),
    choice('mode', 'Display', 'inline', ['inline', 'popover']),
  ],
  setup(e, v, log, button) {
    e.showAlpha = true;
    e.disabled = Boolean(v.disabled);
    e.readonly = Boolean(v.readonly);
    e.displayMode = v.mode as typeof e.displayMode;
    e.trigger = 'input';
    e.panels = ['area', 'hue', 'alpha', 'inputs'];
    e.addEventListener('valueInput', () => log(e.currentValue));
  },
});
