import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F18',
  title: 'Offscreen pausing and visibility-aware rendering',
  expected:
    'Hidden pickers stop rendering but still deliver values; on reveal they render once with the latest value.',
  controls: [check('pause', 'pauseWhenHidden', true)],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue'];
    e.pauseWhenHidden = Boolean(v.pause);
    e.onPause = () => log('paused');
    e.onResume = () => log('resumed with one render');
    button('Collapse', () => e.setAttribute('hidden', ''));
    button('Expand', () => e.removeAttribute('hidden'));
  },
});
