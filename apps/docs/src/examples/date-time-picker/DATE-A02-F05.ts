import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F05',
  title: 'Year mode',
  description: 'Picks a calendar year from a page of years.',
  expectedBehavior:
    'The grid shows a page of years containing the value; prev/next move by one page. With yearsPerPage 12 the page is a decade padded by one year on each side. Years outside min/max are disabled.',
  controls: [
    select('yearsPerPage', 'yearsPerPage', '12', ['9', '12', '20']),
    check('bounded', 'Limit to 2015–2030', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'mode',
      type: "'year'",
      description: 'Year selection.',
    },
    {
      kind: 'Property',
      name: 'yearsPerPage',
      type: 'number',
      description: 'Years shown per page (default 12).',
    },
    {
      kind: 'Property',
      name: 'min / max',
      type: 'Date',
      description: 'Selectable bounds.',
    },
  ],
  attributes: [
    ['mode', 'year'],
    ['years-per-page', '12'],
  ],
  props: (v) => ({
    mode: 'year',
    valueType: 'date',
    yearsPerPage: Number(v.yearsPerPage),
    defaultValue: new Date('2024-01-01T00:00:00Z'),
    ...(v.bounded === true
      ? {
          min: new Date('2015-01-01T00:00:00Z'),
          max: new Date('2030-12-31T00:00:00Z'),
        }
      : {}),
  }),
  setup(h, v) {
    h.button('Open popup', () => {
      h.el.show();
    });
  },
});
