import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A06-F08',
  'Download and export',
  'Download either image or the report.',
  {
    setup: ({ s, button }) => {
      button('Download before', () => s.download('before'));
      button('Download after', () => s.download('after'));
    },
    code: "button('Download before', () => s.download('before'));\nbutton('Download after', () => s.download('after'));",
  },
);
