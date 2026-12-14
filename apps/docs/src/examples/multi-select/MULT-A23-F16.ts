import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F16',
  'Native fallback feature mapping and degradation matrix',
  'nativeUnsupportedFeatures lists what the native select cannot show.',
  [['max-selected', '3']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
      f.virtualScroll = true;
    },
    actions: [
      ['Lost features', (f) => ({ lost: f.nativeUnsupportedFeatures() })],
    ],
  },
);
