import {
  check,
  pickerExample,
  select,
  show,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F09',
  title: 'Quarter view and terminal quarter selection',
  description:
    'Quarter mode lists four quarters and commits the quarter start or end.',
  expectedBehavior:
    'Choosing a quarter commits a value and emits quarter-cell-click; labels follow quarterLabelFormatter.',
  controls: [
    select('format', 'quarterLabelFormat', 'short', [
      'short',
      'long',
      'months',
    ]),
    select('anchor', 'periodValue', 'start', ['start', 'end']),
    check('months', 'showQuarterMonths', true),
    check('view', 'showQuarterView in mode date', false),
    check('custom', 'custom quarterLabelFormatter', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'quarterLabelFormat',
      type: "'short' | 'long' | 'months'",
      description: 'How a quarter is written.',
    },
    {
      kind: 'Property',
      name: 'showQuarterMonths',
      type: 'boolean',
      description: 'Months under each quarter.',
    },
    {
      kind: 'Property',
      name: 'showQuarterView',
      type: 'boolean',
      description: 'A quarter view between months and years.',
    },
    {
      kind: 'Property',
      name: 'quarterLabelFormatter',
      type: '(quarter, wall) => string',
      description: 'Label of a quarter.',
    },
    {
      kind: 'Event',
      name: 'war-quarter-cell-click',
      type: '{ date, wall, event }',
      description: 'Fires when a quarter is clicked.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    ...{
      mode: v.view ? 'date' : 'quarter',
      startView: 'quarter',
      showQuarterView: Boolean(v.view),
      showQuarterMonths: Boolean(v.months),
      quarterLabelFormat: v.format,
      periodValue: v.anchor,
      ...(v.custom
        ? { quarterLabelFormatter: (q: number) => `Trimestre ${String(q)}` }
        : {}),
    },
  }),
  setup(h, v) {
    h.el.show();
    h.el.addEventListener('war-quarter-cell-click', (e) => {
      h.log(`quarter-cell-click ${show((e as CustomEvent).detail.date)}`);
    });
  },
});
