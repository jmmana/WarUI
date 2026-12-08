import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A02-F03',
  'Range pair (from and to)',
  'The two values are validated against each other.',
  {
    attributes: [
      ['label', 'Price range'],
      ['range', true],
    ],
    setup: ({ g }) => {
      g.inputs = [
        { name: 'from', type: 'number', label: 'From' },
        { name: 'to', type: 'number', label: 'To' },
      ];
      g.addEventListener('war-range-change', () => g.validate());
    },
    code: "g.inputs = [{ name: 'from', type: 'number', label: 'From' }, { name: 'to', type: 'number', label: 'To' }];\ng.addEventListener('war-range-change', () => g.validate());",
  },
);
