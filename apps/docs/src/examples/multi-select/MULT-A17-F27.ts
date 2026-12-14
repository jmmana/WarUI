import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F27',
  'Interactive token reference and contrast checker',
  'The manifest lists every token and contrastOf checks a pair against WCAG.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      ['Manifest', (f) => ({ count: f.tokenManifest().length })],
      [
        'Contrast 0,0,0 on 255,255,255',
        (f) => ({ ratio: f.contrastOf([0, 0, 0], [255, 255, 255]) }),
      ],
    ],
  },
);
