import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A04-F12',
  'Error handling and safe defaults',
  'Bad links are skipped or reported and never break the page.',
  {
    setup: ({ d, button }) => {
      d.strict = true;
      button('Feed bad data', () => {
        d.items = [
          null,
          { id: '', label: 'no id' },
          { id: 'usage', label: 'Usage' },
          { id: 'usage', label: 'Duplicate' },
          { id: 'x', label: 'Missing' },
          { id: 'y', label: 'Unsafe', href: 'javascript:alert(1)' },
        ] as never;
      });
    },
    code: "d.strict = true;\nbutton('Feed bad data', () => { d.items = [null, { id: '', label: 'no id' }, { id: 'usage', label: 'Usage' }, { id: 'usage', label: 'Duplicate' }, { id: 'x', label: 'Missing' }, { id: 'y', label: 'Unsafe', href: 'javascript:alert(1)' }] as never; });",
  },
);
