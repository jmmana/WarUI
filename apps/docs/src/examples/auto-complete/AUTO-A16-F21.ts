import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F21',
  'Custom adornment templates with context',
  'prefix, suffix, clear and toggle templates receive open, loading, value and disabled.',
  [
    ['clearable', true],
    ['showToggle', true],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
      f.prefixTemplate = (c) => (c.open ? '▲' : '▼');
      f.suffixTemplate = (c) => String(c.value.length);
      f.clearTemplate = () => 'Clear';
    },
  },
);
