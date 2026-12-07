import {
  check,
  pickerExample,
  select,
  text,
  show,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F03',
  title: 'Decade view grid',
  description:
    'Decades around the active century, labelled by their first year or a custom formatter.',
  expectedBehavior:
    'The decade view shows twelve decades. decade-cell-click fires and a click drills down to years.',
  controls: [check('custom', 'custom decadeLabelFormatter', false)],
  api: [
    {
      kind: 'Property',
      name: 'decadeLabelFormatter',
      type: '(startYear: number) => string',
      description: 'Label of each decade cell.',
    },
    {
      kind: 'Event',
      name: 'war-decade-cell-click',
      type: '{ date, wall, event }',
      description: 'Fires when a decade cell is clicked.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    ...{
      mode: 'date',
      startView: 'decade',
      ...(v.custom
        ? {
            decadeLabelFormatter: (y: number) =>
              `${String(y)}-${String(y + 9)}`,
          }
        : {}),
    },
  }),
  setup(h, v) {
    void v;
    h.el.show();
    h.el.addEventListener('war-decade-cell-click', (e) => {
      h.log(`decade-cell-click ${show((e as CustomEvent).detail.date)}`);
    });
  },
});
