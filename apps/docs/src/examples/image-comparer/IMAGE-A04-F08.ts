import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A04-F08',
  'Fullscreen and expanded view',
  'Full screen uses the browser feature.',
  {
    attributes: [['tools', 'fullscreen']],
    setup: async ({ s, doc, log, button }) => {
      button('Full screen', async () => {
        await s.toggleFullscreen();
        log(doc.fullscreenElement ? 'full screen' : 'not available here');
      });
    },
    code: "button('Full screen', async () => { await s.toggleFullscreen(); log(doc.fullscreenElement ? 'full screen' : 'not available here'); });",
  },
);
