import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A03-F11',
  'Label truncation with tooltip',
  "Long labels are cut with an ellipsis and keep the full text as the chip's title.",
  [],
  {
    setup: (f) => {
      f.style.setProperty('--war-multi-select-tag-max-width', '8rem');
      f.value = ['São Tomé and Príncipe', 'New Zealand', 'United States'];
    },
  },
);
