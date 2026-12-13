import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F10',
  title: 'Layout-thrash-free geometry handling',
  expected:
    'With the cache on a drag reads the geometry once; scroll or resize invalidates it and the mapping stays correct.',
  controls: [choice('cache', 'geometryCache', 'auto', ['auto', 'off'])],
  setup(e, v, log, button) {
    e.panels = ['area', 'hue'];
    e.geometryCache = v.cache as typeof e.geometryCache;
    e.addEventListener('valueInput', () =>
      log(`rect reads this gesture: ${e.geometryReads}`),
    );
    button('invalidateGeometry()', () => e.invalidateGeometry());
  },
});
