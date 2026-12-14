import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F06',
  title: 'Lazy mounting of popover content',
  expected:
    'Closed pickers render no panel; the first open mounts it, mounted-panel counters follow and the value survives remounts.',
  controls: [
    check('lazy', 'lazyMount', true),
    choice('keep', 'keepMounted', 'never', [
      'never',
      'after-first-open',
      'always',
    ]),
  ],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.lazyMount = Boolean(v.lazy);
    e.keepMounted = v.keep as typeof e.keepMounted;
    const show = () =>
      log(`panel mounted: ${String(e.panelMounted)}, value ${e.currentValue}`);
    e.onPanelMount = show;
    e.onPanelUnmount = show;
    show();
    button('Open / close', () => (e.isOpen ? e.hide() : e.show()));
  },
});
