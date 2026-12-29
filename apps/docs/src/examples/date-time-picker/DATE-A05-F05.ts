import {
  check,
  pickerExample,
  select,
  show,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F05',
  title: 'Drill-down via cell selection',
  description:
    'Choosing a year or month drills down to the next finer view with the chosen period active.',
  expectedBehavior:
    'From the decade view, a click opens years, then months, then days, on the same month and day of month as before; drill-down is emitted at each step.',
  controls: [check('log', 'Event log', true)],
  api: [
    {
      kind: 'Event',
      name: 'war-drill-down',
      type: '{ from, to, date }',
      description: 'Fires when a cell drills down.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    ...{ mode: 'date', startView: 'decade' },
  }),
  setup(h, v) {
    h.el.show();
    if (v.log)
      h.el.addEventListener('war-drill-down', (e) => {
        h.log(`drill-down ${show((e as CustomEvent).detail)}`);
      });
  },
});
