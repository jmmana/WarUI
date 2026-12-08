import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A09-F02',
  'Logical placement and alignment',
  'bottom-start follows the writing direction.',
  {
    attributes: [['placement', 'bottom-start']],
    setup: ({ drop, button }) => {
      for (const dir of ['ltr', 'rtl'])
        button(dir, () => {
          drop.setAttribute('dir', dir);
          void drop.show();
        });
    },
    code: "for (const dir of ['ltr', 'rtl']) button(dir, () => { drop.setAttribute('dir', dir); void drop.show(); });",
  },
);
