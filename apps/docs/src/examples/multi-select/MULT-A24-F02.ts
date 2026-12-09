import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F02',
  'Safe Rendering of Selected Chips and Summary Text',
  'Chips are plain text too: markup in a selected label is not interpreted.',
  [],
  {
    options: ['<img src=x onerror=alert(1)>', '<b>Bold</b> label'],
    setup: (f) => {
      f.value = ['<b>Bold</b> label'];
    },
  },
);
