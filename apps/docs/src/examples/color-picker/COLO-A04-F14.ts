import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A04-F14',
  title: 'Custom swatches persistence',
  expected:
    'Custom swatches are stored under their own key, separate from recent colors. On load they merge with the customSwatches prop by the chosen strategy, invalid stored colors are dropped with a warning, and a failure never discards what is in memory.',
  controls: [
    choice('merge', 'customMergeStrategy', 'append', [
      'replace',
      'prepend',
      'append',
    ]),
    textControl('key', 'customStorageKey', 'war-color-picker-custom-demo'),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [];
    e.customSwatches = [0, 60, 120, 180].map((h) => ({ h, s: 70, v: 85 }));
    e.allowCustomAdd = true;
    e.swatchColumns = 4;
    e.customStorage = 'local';
    e.customStorageKey = String(v.key);
    e.customMergeStrategy = v.merge as typeof e.customMergeStrategy;
    e.addEventListener('storageError', (event) =>
      log(
        `storageError ${JSON.stringify((event as CustomEvent).detail.operation)}`,
      ),
    );
  },
});
