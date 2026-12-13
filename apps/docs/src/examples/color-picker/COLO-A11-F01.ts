import {
  bindReadout,
  colorpickerExample,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F01',
  title: 'Unified pointer input on the saturation/value area',
  expected:
    'Any enabled pointer type moves the thumb, dragging emits changes, release commits once and disabled types are ignored.',
  controls: [
    check('mouse', 'mouse', true),
    check('touch', 'touch', true),
    check('pen', 'pen', true),
    check('disabled', 'disabled'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.defaultValue = 'hsl(210, 70%, 50%)';
    e.disabled = Boolean(v.disabled);
    e.pointerTypes = ['mouse', 'touch', 'pen'].filter((t) => v[t]);
    e.onValueCommit = (d) => log(`commit ${d.value} via ${d.pointerType}`);
    bindReadout(e, log, (x) => `last pointer: ${x.lastPointerType ?? '-'}`);
  },
});
