import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A08-F10',
  'Custom templates and slots',
  'A slot replaces built-in text with your own markup.',
  {
    setup: ({ s, el }) => {
      s.append(el('em', 'Nothing to compare yet', { slot: 'empty' }));
      s.before = s.afterSrc = '';
    },
    code: "s.append(el('em', 'Nothing to compare yet', { slot: 'empty' }));\ns.before = s.afterSrc = '';",
  },
);
