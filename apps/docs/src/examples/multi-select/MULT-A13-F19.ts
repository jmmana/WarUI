import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F19',
  'Page scroll-lock while the panel is open',
  'lock-scroll stops the page from scrolling while the panel is open and restores it on close.',
  [['lock-scroll', '']],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo'];
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
          return { overflow: f.ownerDocument.documentElement.style.overflow };
        },
      ],
      [
        'Close',
        (f) => {
          f.hide();
          return { overflow: f.ownerDocument.documentElement.style.overflow };
        },
      ],
    ],
  },
);
