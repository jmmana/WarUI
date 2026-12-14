import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F13',
  title: 'WarPopover trigger integration',
  expected:
    'Opening moves focus into the picker, only one popover stays open by default, Cancel restores the pre-open value.',
  controls: [
    choice('placement', 'placement', 'bottom-start', [
      'top',
      'bottom',
      'bottom-start',
      'bottom-end',
      'start',
      'end',
    ]),
    choice('commit', 'commitMode', 'live', ['live', 'confirm']),
  ],
  setup(e, v, log) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.placement = v.placement as typeof e.placement;
    e.commitMode = v.commit as typeof e.commitMode;
    e.addEventListener('openChange', (ev) =>
      log(`open=${String((ev as CustomEvent<{ open: boolean }>).detail.open)}`),
    );
  },
});
