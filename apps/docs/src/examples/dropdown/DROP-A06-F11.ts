import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A06-F11',
  'Item events and context payload',
  'Highlight and select report their detail.',
  {
    setup: ({ drop, log }) => {
      drop.addEventListener('war-highlight', (e) =>
        log(`highlight ${(e as CustomEvent<{ id: string }>).detail.id}`),
      );
    },
    code: "drop.addEventListener('war-highlight', (e) => log(`highlight ${(e as CustomEvent<{ id: string }>).detail.id}`));",
  },
);
