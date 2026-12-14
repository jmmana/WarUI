import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A26-F04',
  'Expected-behaviour notes with self-check steps',
  'Each step can be run: open, highlight the next option and select it.',
  [],
  {
    actions: [
      [
        '1. Open',
        (f) => {
          f.show();
          return f.open;
        },
      ],
      [
        '2. Highlight next',
        async (f) => {
          f.setHighlight(0);
          return (await f.getDebugSnapshot()).state;
        },
      ],
      [
        '3. Select',
        (f) => {
          f.setInput('Beta');
          return f.inputValue;
        },
      ],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
