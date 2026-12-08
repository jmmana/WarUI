import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A04-F09',
  'Nested and hierarchical lists',
  'Levels expand with arrows or Enter and selecting a parent selects its children.',
  {
    attributes: [
      ['label', 'Folders'],
      ['multiple', true],
      ['cascade', true],
      ['checkboxes', true],
    ],
    setup: ({ s, button }) => {
      s.items = [
        {
          value: 'src',
          text: 'src',
          children: [
            {
              value: 'ui',
              text: 'ui',
              children: [{ value: 'a', text: 'button.ts' }],
            },
            { value: 'b', text: 'index.ts' },
          ],
        },
        { value: 'readme', text: 'README' },
      ];
      s.expandedKeys = ['src'];
      button('Expand ui', () => s.expand('ui'));
    },
    code: "s.items = [{ value: 'src', text: 'src', children: [{ value: 'ui', text: 'ui', children: [{ value: 'a', text: 'button.ts' }] }, { value: 'b', text: 'index.ts' }] }, { value: 'readme', text: 'README' }];\ns.expandedKeys = ['src'];\nbutton('Expand ui', () => s.expand('ui'));",
  },
);
