import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A10-F11',
  title: 'Class hooks per subpart',
  expected:
    'The rendered classes follow the classNames map; the handle class turns on only while dragging in state-function mode.',
  controls: [
    textControl('root', 'classNames.root', 'brand-root'),
    textControl('handle', 'classNames.areaHandle', 'brand-handle'),
    check('state', 'state function', true),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'hue'];
    e.classNames = {
      root: String(v.root),
      areaHandle: v.state
        ? (s) => (s.dragging ? String(v.handle) : '')
        : String(v.handle),
    };
    const show = () =>
      log(
        `root: ${e.shadowRoot?.querySelector('.panel')?.className ?? ''} | handle: ${e.shadowRoot?.querySelector('.area .thumb')?.className ?? ''}`,
      );
    e.addEventListener('valueInput', show);
    e.addEventListener('valueChange', show);
    void e.updateComplete.then(show);
  },
});
