import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F06',
  'Panel max height and internal scrolling',
  'The popup height is a CSS custom property, --war-multi-select-max-height (8rem here); longer lists scroll.',
  [],
  {
    setup: (f) => {
      f.style.setProperty('--war-multi-select-max-height', '8rem');
    },
  },
);
