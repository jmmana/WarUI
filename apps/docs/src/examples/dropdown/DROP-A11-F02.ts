import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A11-F02',
  'Virtualised long lists',
  '10,000 rows with only a window in the DOM.',
  {
    attributes: [
      ['virtual', true],
      ['max-height', '240'],
    ],
    setup: ({ drop, log }) => {
      drop.items = Array.from({ length: 10000 }, (_, i) => ({
        id: `row-${i}`,
        label: `Row ${i + 1}`,
      }));
      drop.addEventListener('war-after-open', () =>
        log(
          `rows in DOM: ${drop.shadowRoot!.querySelectorAll('[part~="item"]').length} of 10000`,
        ),
      );
    },
    code: "drop.items = Array.from({ length: 10000 }, (_, i) => ({ id: `row-${i}`, label: `Row ${i + 1}` }));\ndrop.addEventListener('war-after-open', () => log(`rows in DOM: ${drop.shadowRoot!.querySelectorAll('[part~=\"item\"]').length} of 10000`));",
  },
);
