import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A14-F20',
  'Zero Telemetry Verification Panel',
  'Use the field, then check: fetch and sendBeacon calls made meanwhile are counted.',
  [],
  {
    setup: (box) => {
      box.addEventListener('focusin', () => performance.mark('combo-start'), {
        once: true,
      });
    },
    actions: [
      [
        'Network requests since first focus',
        () => {
          const start =
            performance.getEntriesByName('combo-start')[0]?.startTime ?? 0;
          return performance
            .getEntriesByType('resource')
            .filter((e) => e.startTime > start).length;
        },
      ],
    ],
  },
);
