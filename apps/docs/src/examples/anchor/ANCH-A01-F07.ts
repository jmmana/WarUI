import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A01-F07',
  'External and cross-page links',
  'External links open in a new tab; links to other pages are left to the browser.',
  {
    setup: ({ d }) => {
      d.items = [
        ...(d.items ?? []),
        {
          id: 'repo',
          label: 'Repository',
          href: 'https://github.com/jmmana/warui',
          external: true,
        },
      ];
    },
    code: "d.items = [...(d.items ?? []), { id: 'repo', label: 'Repository', href: 'https://github.com/jmmana/warui', external: true }];",
  },
);
