import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A06-F01',
  'People picker',
  'People appear with avatars or initials and can be selected.',
  {
    attributes: [
      ['label', 'Assign to'],
      ['preset', 'people'],
      ['multiple', true],
      ['searchable', true],
    ],
    setup: ({ s }) => {
      s.items = [
        { value: 'ar', text: 'Ana Ruiz', description: 'Design' },
        { value: 'lm', text: 'Luis Mora', description: 'Engineering' },
        { value: 'jk', text: 'June Kim', description: 'Support' },
      ];
    },
    code: "s.items = [{ value: 'ar', text: 'Ana Ruiz', description: 'Design' }, { value: 'lm', text: 'Luis Mora', description: 'Engineering' }, { value: 'jk', text: 'June Kim', description: 'Support' }];",
  },
);
