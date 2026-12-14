import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F12',
  title: 'Close on outside click and Escape',
  expected:
    'Pressing the page closes with reason outside, the ignored region never closes it, Escape closes with reason escape and a veto keeps it open.',
  controls: [
    check('outside', 'closeOnOutsideClick', true),
    check('escape', 'closeOnEscape', true),
    check('ignore', 'outsideIgnore selector', true),
    check('veto', 'veto close'),
  ],
  setup(e, v, log) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.closeOnOutsideClick = Boolean(v.outside);
    e.closeOnEscape = Boolean(v.escape);
    e.outsideIgnore = v.ignore ? '.toolbar' : undefined;
    const gate = (g: { preventDefault(): void }) => {
      if (v.veto) g.preventDefault();
    };
    e.onInteractOutside = gate;
    e.onEscapeKeyDown = gate;
    e.addEventListener('openChange', (ev) =>
      log(`reason=${(ev as CustomEvent<{ reason: string }>).detail.reason}`),
    );
  },
});
