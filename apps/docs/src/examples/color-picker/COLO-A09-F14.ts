import {
  colorpickerExample,
  numberControl,
  textControl,
} from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A09-F14',
  title: 'Logical placement options (start/end)',
  expected:
    'Logical placements swap sides with the direction while physical ones stay fixed.',
  controls: [
    choice('placement', 'popoverPlacement', 'bottom-end', [
      'bottom-start',
      'bottom-end',
      'left',
      'right',
      'start',
      'end',
    ]),
    choice('label', 'labelPosition', 'start', ['start', 'end', 'top']),
    choice('dir', 'dir', 'ltr', ['ltr', 'rtl']),
  ],
  setup(e, v, log) {
    e.displayMode = 'popover';
    e.setAttribute('dir', String(v.dir));
    e.placement = v.placement as typeof e.placement;
    e.panels = ['area', 'hue', 'inputs'];
    e.labelPosition = v.label as typeof e.labelPosition;
    e.open = true;
    void e.updateComplete.then(() =>
      log(
        `placement ${v.placement} in ${v.dir}: ${e.shadowRoot?.querySelector<HTMLElement>('[data-placement]')?.dataset.placement ?? 'closed'}`,
      ),
    );
  },
});
