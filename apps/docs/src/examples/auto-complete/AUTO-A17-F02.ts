import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F02',
  'Design Tokens as CSS Custom Properties',
  'Design tokens are CSS custom properties: --war-color-primary is overridden on this field only.',
  [],
  {
    setup: (f) => {
      f.style.setProperty('--war-color-primary', '#b4236b');
      f.style.setProperty('--war-color-on-primary', '#ffffff');
    },
  },
);
