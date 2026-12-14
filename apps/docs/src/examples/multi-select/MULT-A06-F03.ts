import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const rows = [
  { value: 'de', label: 'Germany', g: 'Europe' },
  { value: 'fr', label: 'France', g: 'Europe' },
  { value: 'jp', label: 'Japan', g: 'Asia' },
];

export default warMultiSelectExample(
  'MULT-A06-F03',
  'Custom Group Header Template',
  'groupHeaderTemplate replaces the header label and receives the group key, counts and selected total.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.groupBy = 'g';
      f.options = rows;
      f.groupHeaderTemplate = (c) =>
        `${c.label} (${c.selected}/${c.total} chosen)`;
      f.groupHeaderClass = (key) => `header-${key.toLowerCase()}`;
      f.select('de');
      f.show();
    },
    actions: [
      [
        'Read headers',
        (f) =>
          [...(f.shadowRoot?.querySelectorAll('[part=group-label]') ?? [])].map(
            (n) => n.textContent?.trim(),
          ),
      ],
    ],
  },
);
