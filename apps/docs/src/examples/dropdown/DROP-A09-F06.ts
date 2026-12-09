import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A09-F06',
  'Localised shortcut and key names',
  'Key names can be translated.',
  {
    setup: ({ drop, button }) => {
      button('German key names', () => {
        drop.keyNames = { mod: 'Strg' };
        void drop.show();
      });
    },
    code: "button('German key names', () => { drop.keyNames = { mod: 'Strg' }; void drop.show(); });",
  },
);
