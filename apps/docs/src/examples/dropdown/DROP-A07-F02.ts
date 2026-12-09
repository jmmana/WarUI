import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A07-F02',
  'Complete keyboard map',
  'Arrows, Home, End, letters, Enter, Space, Escape.',
  {
    setup: ({ drop, log }) => {
      drop.addEventListener('keydown', (e) => log(`key ${e.key}`));
    },
    code: "drop.addEventListener('keydown', (e) => log(`key ${e.key}`));",
  },
);
