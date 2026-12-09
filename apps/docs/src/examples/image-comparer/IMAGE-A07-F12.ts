import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A07-F12',
  'Descriptions of change over time',
  'describeChanges() says what changed since the previous step.',
  {
    setup: async ({ s, log, button }) => {
      button('Move divider', async () => {
        s.setPosition(s.position === 70 ? 30 : 70);
        await s.updateComplete;
        log(s.describeChanges());
      });
    },
    code: "button('Move divider', async () => { s.setPosition(s.position === 70 ? 30 : 70); await s.updateComplete; log(s.describeChanges()); });",
  },
);
