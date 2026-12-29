import {
  check,
  pickerExample,
  select,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F08',
  title: 'Year as terminal selection view',
  description:
    'In year mode, picking a year commits a value anchored to its start or end.',
  expectedBehavior:
    'The year view is the last view and the committed value follows yearValueAnchor.',
  controls: [
    select('yearValueAnchor', 'yearValueAnchor', 'start', ['start', 'end']),
    check('closeOnSelect', 'closeOnSelect', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'yearValueAnchor',
      type: "'start' | 'end'",
      description: 'Boundary stored for a year.',
    },
  ],
  attributes: [],
  props: (v) => ({
    valueType: 'date',
    ...{ mode: 'year', yearValueAnchor: v.yearValueAnchor, closeOnSelect: v.closeOnSelect },
  }),
  setup(h, v) {
    void v;
    h.el.show();
  },
});
