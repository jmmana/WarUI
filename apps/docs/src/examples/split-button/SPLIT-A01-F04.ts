import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A01-F04',
  'Layout mode presets (split, dropdown-only, button-only)',
  'The same element as a split control, a menu button or a plain button.',
  {
    setup: ({ another }) => {
      another({ mode: 'dropdown-only', label: 'dropdown-only' });
      another({ mode: 'button-only', label: 'button-only' });
    },
    code: "another({ mode: 'dropdown-only', label: 'dropdown-only' });\nanother({ mode: 'button-only', label: 'button-only' });",
  },
);
