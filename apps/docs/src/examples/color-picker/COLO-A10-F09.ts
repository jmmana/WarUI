import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F09',
  title: 'Interactive state styling tokens',
  expected:
    'Tabbing shows the custom focus ring, dragging sets data-dragging, disabled dims and blocks, read-only stays focusable but blocks changes.',
  controls: [
    textControl('ring', 'focus ring color', '#336699'),
    numberControl('width', 'ring width', 3, 1, 6),
    numberControl('offset', 'ring offset', 2, 0, 6),
    check('disabled', 'disabled', false),
    check('readonly', 'readOnly', false),
    numberControl('opacity', 'disabled opacity', 0.5, 0.1, 1),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue', 'alpha'];
    e.disabled = Boolean(v.disabled);
    e.readonly = Boolean(v.readonly);
    e.tokens = {
      'focus-ring-color': String(v.ring),
      'focus-ring-width': `${Number(v.width)}px`,
      'focus-ring-offset': `${Number(v.offset)}px`,
      'disabled-opacity': String(v.opacity),
    };
    e.addEventListener('valueInput', () =>
      log(`data-dragging=${e.hasAttribute('data-dragging')}`),
    );
  },
});
