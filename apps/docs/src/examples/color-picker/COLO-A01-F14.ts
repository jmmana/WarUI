import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A01-F14',
  title: 'Bottom-sheet display mode',
  expected:
    'The trigger slides a sheet up from the bottom edge. Dragging inside the area never dismisses it. Swiping down on the grab handle closes the sheet when dismiss on swipe is on; the handle also holds a keyboard close button. Safe-area insets are respected and reduced motion removes the slide.',
  controls: [
    choice('height', 'Sheet height', 'auto', ['auto', 'half', 'full']),
    check('swipe', 'Dismiss on swipe', true),
    choice('commitMode', 'Commit mode', 'live', ['live', 'confirm']),
  ],
  setup(e, v, log) {
    e.displayMode = 'bottom-sheet';
    e.sheetHeight = v.height as 'auto' | 'half' | 'full';
    e.dismissOnSwipe = Boolean(v.swipe);
    e.commitMode = v.commitMode === 'confirm' ? 'confirm' : 'live';
    e.addEventListener('openChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
