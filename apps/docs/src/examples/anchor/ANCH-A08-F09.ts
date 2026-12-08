import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A08-F09',
  'Data adapters',
  'adapter turns your records into links.',
  {
    setup: ({ d }) => {
      d.items = undefined;
      d.adapter = (raw) => {
        const page = raw as { slug: string; title: string };
        return { id: page.slug, label: page.title };
      };
      d.rawItems = [
        { slug: 'usage', title: 'How to use it' },
        { slug: 'reference', title: 'API reference' },
      ];
    },
    code: "d.items = undefined;\nd.adapter = (raw) => { const page = raw as { slug: string; title: string }; return { id: page.slug, label: page.title }; };\nd.rawItems = [{ slug: 'usage', title: 'How to use it' }, { slug: 'reference', title: 'API reference' }];",
  },
);
