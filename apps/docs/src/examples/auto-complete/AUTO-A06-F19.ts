import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const offices = [
  { name: 'Berlin', region: 'Europe', country: 'Germany' },
  { name: 'Munich', region: 'Europe', country: 'Germany' },
  { name: 'Lyon', region: 'Europe', country: 'France' },
  { name: 'Austin', region: 'Americas', country: 'USA' },
];

export default warAutocompleteExample(
  'AUTO-A06-F19',
  'Multi-level nested groups',
  'groupBy takes an array of fields; each section header shows the path, such as Europe › Germany.',
  [],
  {
    setup: (f) => {
      f.options = offices;
      f.textField = 'name';
      f.groupBy = ['region', 'country'];
    },
    actions: [
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
    ],
  },
);
