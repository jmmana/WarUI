import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A07-F06',
  'Item-level semantics',
  'Both images are named and the divider reports its value.',
  {
    attributes: [['text-alternative', 'visible']],
    setup: async ({ s, log, button }) => {
      button('Read', async () => {
        await s.updateComplete;
        log(s.asText().join('. '));
      });
    },
    code: 'button(\'Read\', async () => { await s.updateComplete; log(s.asText().join(". ")); });',
  },
);
