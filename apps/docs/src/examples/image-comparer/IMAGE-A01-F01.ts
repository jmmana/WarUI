import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A01-F01',
  'Before and after slider',
  'Drag the divider to reveal one image over the other.',
  {
    setup: async ({ s, log, button }) => {
      button('Position', async () => {
        await s.updateComplete;
        log(`position ${s.position}`);
      });
    },
    code: "button('Position', async () => { await s.updateComplete; log(`position ${s.position}`); });",
  },
);
