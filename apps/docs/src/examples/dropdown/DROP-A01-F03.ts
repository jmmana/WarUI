import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A01-F03',
  'Open and close delays',
  'Opening waits 500 ms and closing 800 ms.',
  {
    attributes: [
      ['trigger', 'hover'],
      ['open-delay', '500'],
      ['close-delay', '800'],
    ],
  },
);
