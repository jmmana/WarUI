import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F06',
  title: 'Scrub-to-drag channel labels',
  expected:
    'Dragging a channel label horizontally changes the value by the sensitivity per pixel and logs scrubStart, scrub and scrubEnd. Escape during a drag restores the value from before the drag.',
  controls: [
    check('scrub', 'scrubbable', true),
    numberControl('sensitivity', 'scrubSensitivity', 1, 0.1, 10),
    check('lock', 'pointerLock'),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showChannelFields = true;
    e.scrubbable = Boolean(v.scrub);
    e.scrubSensitivity = Number(v.sensitivity);
    e.pointerLock = Boolean(v.lock);
    for (const name of ['scrubStart', 'scrub', 'scrubEnd'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
