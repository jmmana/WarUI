import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F02',
  'Custom element',
  'The component is the plain custom element war-multi-select with attributes and properties.',
  [['max-selected', '3']],
  {
    setup: (f) => {
      f.value = ['Japan'];
    },
    actions: [
      [
        'Property vs attribute',
        async (f) => {
          f.maxSelected = 2;
          await f.updateComplete;
          return {
            tag: f.tagName.toLowerCase(),
            maxSelectedProperty: f.maxSelected,
            maxSelectedAttribute: f.getAttribute('max-selected'),
            isHTMLElement: f instanceof HTMLElement,
          };
        },
      ],
    ],
  },
);
