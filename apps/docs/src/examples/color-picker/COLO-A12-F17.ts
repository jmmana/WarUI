import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F17',
  title: 'Shared gradient and bitmap cache',
  expected:
    'Previously rendered hues hit the cache; a small cache evicts, and clearing never blanks a visible picker.',
  controls: [
    choice('mode', 'renderCache', 'shared', ['shared', 'instance', 'off']),
    numberControl('size', 'renderCacheSize', 8, 1, 64),
    numberControl('step', 'hue quantization', 5, 1, 30),
  ],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue'];
    e.renderStrategy = 'canvas';
    e.renderCache = v.mode as typeof e.renderCache;
    e.renderCacheSize = Number(v.size);
    e.hueQuantization = Number(v.step);
    e.onCacheStats = (d) =>
      log(
        `hits ${d.hits} misses ${d.misses} evictions ${d.evictions} bytes ${d.bytes}`,
      );
    button('clearRenderCache()', () => e.clearRenderCache());
  },
});
