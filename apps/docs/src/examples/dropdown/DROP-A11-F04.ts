import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A11-F04',
  'Efficient filtering and search',
  'Filtering 5,000 rows reports its time.',
  {
    attributes: [
      ['searchable', true],
      ['virtual', true],
      ['max-height', '240'],
    ],
    setup: ({ drop, log }) => {
      drop.items = Array.from({ length: 5000 }, (_, i) => ({
        id: `row-${i}`,
        label: `Row ${i + 1}`,
      }));
      let start = 0;
      drop.addEventListener(
        'input',
        () => {
          start = performance.now();
        },
        true,
      );
      drop.shadowRoot?.addEventListener(
        'input',
        () => {
          start = performance.now();
        },
        true,
      );
      drop.addEventListener('war-search', () =>
        log(`filtered in ${(performance.now() - start).toFixed(0)} ms`),
      );
    },
    code: "drop.items = Array.from({ length: 5000 }, (_, i) => ({ id: `row-${i}`, label: `Row ${i + 1}` }));\nlet start = 0;\ndrop.addEventListener('input', () => { start = performance.now(); }, true);\ndrop.shadowRoot?.addEventListener('input', () => { start = performance.now(); }, true);\ndrop.addEventListener('war-search', () => log(`filtered in ${(performance.now() - start).toFixed(0)} ms`));",
  },
);
