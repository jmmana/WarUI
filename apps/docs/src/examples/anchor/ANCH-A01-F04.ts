import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A01-F04',
  'Nested and hierarchical links',
  'Subsections nest under their section and can be folded.',
  {
    setup: ({ d }) => {
      d.collapsible = true;
      d.items = [
        {
          id: 'introduction',
          label: 'Guide',
          children: [
            { id: 'install', label: 'Install' },
            { id: 'usage', label: 'Usage' },
          ],
        },
        { id: 'reference', label: 'Reference' },
      ];
    },
    code: "d.collapsible = true;\nd.items = [{ id: 'introduction', label: 'Guide', children: [{ id: 'install', label: 'Install' }, { id: 'usage', label: 'Usage' }] }, { id: 'reference', label: 'Reference' }];",
  },
);
