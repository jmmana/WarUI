import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A08-F10',
  title: 'Focus trap within the popover',
  expected:
    'With trapFocus on, Tab wraps from the last control to the first and the page behind is inert. With it off, Tab leaves and closeOnBlur closes the popover.',
  controls: [
    check('trap', 'trapFocus', true),
    check('inert', 'inertBackground', true),
    check('blur', 'closeOnBlur', false),
  ],
  markup: () => '',
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.trapFocus = Boolean(v.trap);
    e.inertBackground = Boolean(v.inert);
    e.closeOnBlur = Boolean(v.blur);
    e.onFocusEscapeAttempt = (d) =>
      log(`Tab at the edge (${d.shift ? 'backward' : 'forward'})`);
    button('Page button', () => log('page button received focus'));
  },
});
