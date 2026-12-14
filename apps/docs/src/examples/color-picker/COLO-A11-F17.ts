import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F17',
  title: 'Scroll and resize repositioning',
  expected:
    'Scrolling or resizing keeps the popover attached at most once per frame; a clipped anchor hides or closes it according to the options.',
  controls: [
    check('auto', 'autoUpdate', true),
    check('hide', 'hideWhenDetached'),
    check('close', 'closeOnAnchorHidden'),
  ],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.autoUpdate = Boolean(v.auto);
    e.hideWhenDetached = Boolean(v.hide);
    e.closeOnAnchorHidden = Boolean(v.close);
    e.show();
    button('updatePosition()', () => {
      e.updatePosition();
      log('position recalculated');
    });
  },
});
