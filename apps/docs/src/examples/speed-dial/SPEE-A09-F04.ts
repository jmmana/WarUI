import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A09-F04',
  'Fault-tolerant handling of invalid, missing, or extreme prop/action values',
  'Invalid values fall back to safe defaults.',
  {
    setup: async ({ d, log, button }) => {
      button('Feed it nonsense', async () => {
        Object.assign(d, {
          dialDirection: 'sideways',
          color: 'plaid',
          size: 'enormous',
          theme: 'neon',
          actions: [
            null,
            5,
            { label: '' },
            { label: 'Still works', icon: '✓' },
          ],
        });
        d.openDial();
        await d.updateComplete;
        log(`rendered actions: ${d.getActionCount()}`);
      });
    },
    code: "button('Feed it nonsense', async () => {\n  Object.assign(d, { dialDirection: 'sideways', color: 'plaid', size: 'enormous', theme: 'neon', actions: [null, 5, { label: '' }, { label: 'Still works', icon: '✓' }] });\n  d.openDial();\n  await d.updateComplete;\n  log(`rendered actions: ${d.getActionCount()}`);\n});",
  },
);
