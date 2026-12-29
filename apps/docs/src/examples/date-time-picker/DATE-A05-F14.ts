import { pickerExample, select, text } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A05-F14',
  title: 'Configurable year range window',
  description: 'The size and the start of the window of years.',
  expectedBehavior:
    'The grid holds yearsPerPage years, in 3, 4 or 5 columns, and paging moves by one window.',
  controls: [
    select('size', 'yearsPerPage', '12', ['9', '12', '16', '20', '24']),
    select('align', 'yearWindowAlign', 'decade', [
      'decade',
      'centered',
      'fixed',
    ]),
    text('start', 'yearWindowStart', '2000'),
  ],
  api: [
    {
      kind: 'Property',
      name: 'yearsPerPage',
      type: 'number',
      description: 'Years in the window, 4 to 40.',
    },
    {
      kind: 'Property',
      name: 'yearWindowAlign',
      type: "'decade' | 'centered' | 'fixed'",
      description: 'Where the window starts.',
    },
    {
      kind: 'Property',
      name: 'yearWindowStart',
      type: 'number',
      description: 'The first year of a window when the alignment is fixed.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    mode: 'date',
    startView: 'year',
    yearsPerPage: Number(v.size),
    yearWindowAlign: v.align,
    yearWindowStart: Number(v.start),
  }),
  setup(h) {
    h.el.show();
  },
});
