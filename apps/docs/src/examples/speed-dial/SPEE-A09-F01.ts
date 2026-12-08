import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A09-F01',
  'Smooth rendering across large action lists (50+ actions)',
  'A long list is capped and overflows into a More group.',
  {
    setup: async ({ d, log, button }) => {
      d.actions = Array.from({ length: 60 }, (_, i) => ({
        id: `a${i}`,
        label: `Action ${i + 1}`,
        icon: '•',
      }));
      d.maxActions = 6;
      button('Open and time it', async () => {
        const start = performance.now();
        d.openDial();
        await d.updateComplete;
        log(
          `opened in ${Math.round(performance.now() - start)} ms, shown: ${d.getActionCount()} of 60`,
        );
      });
    },
    code: "d.actions = Array.from({ length: 60 }, (_, i) => ({ id: `a${i}`, label: `Action ${i + 1}`, icon: '•' }));\nd.maxActions = 6;\nbutton('Open and time it', async () => { const start = performance.now(); d.openDial(); await d.updateComplete; log(`opened in ${Math.round(performance.now() - start)} ms, shown: ${d.getActionCount()} of 60`); });",
  },
);
