import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A24-F06',
  'Safe status, empty and error messages',
  'The no-results text is plain text too; markup in it is not interpreted.',
  [['no-results-text', '<b>Nothing</b> found']],
  {
    options: [
      '<img src=x onerror=alert(1)>',
      '<b>Bold</b> label',
      'Normal text',
    ],
  },
);
