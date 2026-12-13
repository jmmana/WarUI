import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F20',
  'Scroll chaining containment inside the panel',
  'The option list uses overscroll-behavior: contain, so reaching its end never scrolls the page.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'];
      f.show();
    },
    actions: [
      [
        'Read overscroll-behavior',
        (f) => ({
          overscroll: getComputedStyle(
            f.shadowRoot?.querySelector('[part=listbox]') as Element,
          ).overscrollBehavior,
        }),
      ],
    ],
  },
);
