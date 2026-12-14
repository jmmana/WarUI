import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F07',
  title: 'Intent-based prewarming',
  expected:
    'Hovering, focusing, idling or scrolling the picker into view loads the chunk once, without mounting any visible DOM.',
  controls: [
    choice('how', 'prewarm', 'hover', [
      'none',
      'hover',
      'focus',
      'idle',
      'visible',
    ]),
    numberControl('delay', 'prewarmDelayMs', 300, 0, 2000),
  ],
  setup(e, v, log, button) {
    e.displayMode = 'popover';
    e.panels = ['area', 'hue'];
    e.prewarm = v.how as typeof e.prewarm;
    e.prewarmDelayMs = Number(v.delay);
    e.onPrewarm = (d) =>
      log(`prewarm via ${d.trigger} at ${Math.round(d.at)} ms`);
    button('preload()', () => void e.preload().then(() => log('chunk ready')));
  },
});
