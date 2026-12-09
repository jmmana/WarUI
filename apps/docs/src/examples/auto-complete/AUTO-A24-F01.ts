import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A24-F01',
  'Plain-text option labels by default',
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
