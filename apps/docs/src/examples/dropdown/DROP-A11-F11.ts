import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A11-F11',
  'Deterministic behaviour and fake time',
  'A fixed clock and locale give the same log.',
  {
    attributes: [['lang', 'en-US']],
    setup: ({ drop, log }) => {
      drop.clock = () => 0;
      drop.addEventListener('war-after-open', () =>
        log(`stamp ${drop.eventLog.at(-1)?.at}`),
      );
    },
    code: "drop.clock = () => 0;\ndrop.addEventListener('war-after-open', () => log(`stamp ${drop.eventLog.at(-1)?.at}`));",
  },
);
