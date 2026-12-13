import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F11',
  title: 'Recent colors persistence adapters',
  expected:
    'The default is memory only. With local storage the list survives a reload under recentStorageKey, a payload with a schema version is stored, and a failing or corrupt store logs storageError without losing the in-memory list.',
  controls: [
    choice('store', 'recentStorage', 'local', ['memory', 'local']),
    textControl('key', 'recentStorageKey', 'war-color-picker-demo'),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [0, 40, 80, 150, 200, 250, 290, 330].map((h) => ({
      h,
      s: 70,
      v: 85,
    }));
    e.swatchColumns = 4;
    e.showRecent = true;
    e.recentStorage = v.store as typeof e.recentStorage;
    e.recentStorageKey = String(v.key);
    e.addEventListener('storageError', (event) =>
      log(
        `storageError ${JSON.stringify((event as CustomEvent).detail.operation)}`,
      ),
    );
  },
});
