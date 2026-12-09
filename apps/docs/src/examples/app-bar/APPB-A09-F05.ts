import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A09-F05',
  'Locale badges and numerals',
  'Badge digits follow the numbering system.',
  {
    attributes: [
      ['show-notifications', true],
      ['unread-count', '42'],
    ],
    setup: ({ bar, button }) => {
      for (const value of ['latn', 'arab', 'deva', 'thai'] as const)
        button(value, () => {
          bar.numberingSystem = value;
        });
    },
    code: "for (const value of ['latn', 'arab', 'deva', 'thai'] as const) button(value, () => { bar.numberingSystem = value; });",
  },
);
