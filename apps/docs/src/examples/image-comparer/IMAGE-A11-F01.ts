import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A11-F01',
  'Rendering cost and frame budget',
  'getDiagnostics() reports the time of the last render against a budget.',
  {
    setup: async ({ s, log, button }) => {
      button('Move divider', async () => {
        s.setPosition(s.position === 70 ? 30 : 70);
        await s.updateComplete;
        log(JSON.stringify(s.getDiagnostics()));
      });
    },
    code: "button('Move divider', async () => { s.setPosition(s.position === 70 ? 30 : 70); await s.updateComplete; log(JSON.stringify(s.getDiagnostics())); });",
  },
);
