import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A11-F11',
  'Deterministic output and fake time',
  'With a fixed clock and locale the same input gives the same log.',
  {
    attributes: [
      ['lang', 'en-US'],
      ['time-zone', 'UTC'],
    ],
    setup: ({ pop, log }) => {
      pop.clock = () => Date.UTC(2026, 0, 1);
      pop.template = (_data, format) => format.date(pop.clock?.() ?? 0);
      pop.addEventListener('war-after-open', () =>
        log(`stamp ${pop.eventLog.at(-1)?.at}`),
      );
    },
    code: "pop.clock = () => Date.UTC(2026, 0, 1);\npop.template = (_data, format) => format.date(pop.clock?.() ?? 0);\npop.addEventListener('war-after-open', () => log(`stamp ${pop.eventLog.at(-1)?.at}`));",
  },
);
