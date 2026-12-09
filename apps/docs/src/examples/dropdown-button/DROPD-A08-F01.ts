import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A08-F01',
  'Plain JavaScript usage',
  'A tag, properties and addEventListener are all it takes.',
  {
    setup: ({ d, log }) => {
      d.addEventListener('war-select', (event) =>
        log(
          `plain listener got ${(event as CustomEvent<{ id: string }>).detail.id}`,
        ),
      );
    },
    code: "d.addEventListener('war-select', (event) => log(`plain listener got ${(event as CustomEvent<{ id: string }>).detail.id}`));",
  },
);
