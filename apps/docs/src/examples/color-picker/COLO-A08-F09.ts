import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F09',
  title: 'Popover focus management on open and close',
  expected:
    'Opening moves focus to initialFocus. Closing restores focus to the trigger, whose name carries the current color. Escape cancels staged changes in confirm mode.',
  controls: [
    choice('focus', 'initialFocus', 'hue', ['first', 'area', 'hue', 'input']),
    check('return', 'returnFocus', true),
    textControl('label', 'triggerLabel', 'Text color'),
  ],
  setup(e, v, log) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.defaultValue = { h: 220, s: 80, v: 85 };
    e.colorNameMode = 'descriptive';
    e.initialFocus = v.focus as typeof e.initialFocus;
    e.returnFocus = Boolean(v.return);
    e.triggerLabel = String(v.label);
    e.addEventListener('openChange', (event) => {
      const d = (event as CustomEvent<{ open: boolean; reason: string }>)
        .detail;
      log(`${d.open ? 'opened' : 'closed'} (${d.reason})`);
    });
  },
});
