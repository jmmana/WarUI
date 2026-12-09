import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F01',
  'Text-Only Option Label Rendering by Default',
  'Option labels are plain text: markup in a label is shown as written, never interpreted.',
  [],
  {
    options: [
      '<img src=x onerror=alert(1)>',
      '<b>Bold</b> label',
      'Normal text',
    ],
  },
);
