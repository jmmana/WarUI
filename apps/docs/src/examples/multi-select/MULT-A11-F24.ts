import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F24',
  'Measured performance budgets and local instrumentation',
  'onTiming reports how long filtering takes, opt in and local only.',
  [],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 5000 },
        (_, i) => `Item ${String(i).padStart(4, '0')}`,
      );
      f.virtualScroll = true;
      f.onTiming = (t) => {
        f.dataset['lastTiming'] = `${t.op}:${Math.round(t.ms)}ms`;
      };
    },
    actions: [
      [
        'Filter',
        (f) => {
          f.setFilter('Item 12');
          return { timing: f.dataset['lastTiming'] };
        },
      ],
    ],
  },
);
