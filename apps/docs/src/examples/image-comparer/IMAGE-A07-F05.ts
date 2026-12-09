import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A07-F05',
  'Data as text alternative',
  'The content of the comparer is also available as a list of text.',
  {
    attributes: [['text-alternative', 'visible']],
    setup: async ({ s, log, button }) => {
      button('Move divider', () => {
        s.setPosition(s.position === 70 ? 30 : 70);
      });
      button('Describe', async () => {
        await s.updateComplete;
        log(s.describe());
      });
    },
    code: "button('Move divider', () => { s.setPosition(s.position === 70 ? 30 : 70); });\nbutton('Describe', async () => { await s.updateComplete; log(s.describe()); });",
  },
);
