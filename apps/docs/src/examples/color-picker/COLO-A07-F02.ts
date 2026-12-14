import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A07-F02',
  title: 'Controlled usage with value and valueChange',
  expected:
    'The parent owns the value. The picker proposes changes through valueChange and shows the value prop again after each interaction. External changes never emit valueChange.',
  controls: [check('reject', 'rejectChanges', false)],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.value = 'hsl(355, 78%, 56%)';
    e.addEventListener('valueChange', (event) => {
      const next = (event as CustomEvent<{ value: string }>).detail.value;
      log(`valueChange ${next}`);
      if (!v.reject) e.value = next;
    });
  },
});
