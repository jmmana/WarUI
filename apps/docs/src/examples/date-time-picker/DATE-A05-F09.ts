import {
  check,
  pickerExample,
  select,
  text,
  show,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F09',
  title: 'Quarter view and terminal quarter selection',
  description:
    'Quarter mode lists four quarters and commits the quarter start or end.',
  expectedBehavior:
    'Choosing a quarter commits a value and emits quarter-cell-click; labels follow quarterLabelFormatter.',
  controls: [check('custom', 'custom quarterLabelFormatter', false)],
  api: [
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
      mode: 'quarter',
      ...(v.custom
        ? { quarterLabelFormatter: (q: number) => `Trimestre ${String(q)}` }
        : {}),
    },
  }),
  setup(h, v) {
    void v;
    h.el.show();
    h.el.addEventListener('war-quarter-cell-click', (e) => {
      h.log(`quarter-cell-click ${show((e as CustomEvent).detail.date)}`);
    });
  },
});
