import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A07-F05',
  'Focus trap and Tab behaviour',
  'Tab closes by default, or cycles inside.',
  {
    setup: ({ drop, button }) => {
      for (const value of ['close', 'trap', 'natural'] as const)
        button(value, () => {
          drop.tabBehaviour = value;
          void drop.show();
        });
    },
    code: "for (const value of ['close', 'trap', 'natural'] as const) button(value, () => { drop.tabBehaviour = value; void drop.show(); });",
  },
);
