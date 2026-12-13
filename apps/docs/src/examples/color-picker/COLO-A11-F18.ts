import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A11-F18',
  title: 'Drag-safe dismissal',
  expected:
    'A drag that starts inside and ends outside never closes the popover, and the decision log explains every outcome.',
  controls: [
    choice('event', 'outsideClickEvent', 'pointerdown', [
      'pointerdown',
      'click',
    ]),
  ],
  setup(e, v, log) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.outsideClickEvent = v.event as typeof e.outsideClickEvent;
    const lines: string[] = [];
    e.addEventListener('interactOutside', (ev) => {
      lines.push((ev as CustomEvent<{ decision: string }>).detail.decision);
      log(lines.slice(-5).join('\n'));
    });
    e.show();
  },
});
