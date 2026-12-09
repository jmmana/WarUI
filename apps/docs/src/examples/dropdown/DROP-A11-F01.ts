import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A11-F01',
  'Instant opening',
  'Positioning time against a 16 ms frame.',
  {
    attributes: [['duration', '0']],
    setup: ({ drop, log }) => {
      drop.addEventListener('war-after-open', () =>
        log(`position ${drop.diagnostics().positionMs.toFixed(1)} ms of 16 ms`),
      );
    },
    code: "drop.addEventListener('war-after-open', () => log(`position ${drop.diagnostics().positionMs.toFixed(1)} ms of 16 ms`));",
  },
);
