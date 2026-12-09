import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F02',
  'Override Global Design Tokens with CSS Custom Properties',
  'Design tokens are CSS custom properties: --war-color-primary is overridden on this field only.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
      f.style.setProperty('--war-color-primary', '#b4236b');
      f.style.setProperty('--war-color-on-primary', '#ffffff');
    },
  },
);
