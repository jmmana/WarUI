import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A03-F12',
  'Zero-layout-shift closed trigger geometry (0 CLS)',
  'The closed trigger has its final size at once, so nothing shifts.',
  {
    setup: async ({ log, button, make }) => {
      button('Measure', async () => {
        const node = make({ label: 'Fresh', icon: '+' });
        const first = node.getBoundingClientRect().height;
        await node.updateComplete;
        await new Promise((done) => setTimeout(done, 100));
        log(
          `height at first render ${first || node.getBoundingClientRect().height}, later ${node.getBoundingClientRect().height}`,
        );
      });
    },
    code: "button('Measure', async () => {\n  const node = make({ label: 'Fresh', icon: '+' });\n  const first = node.getBoundingClientRect().height;\n  await node.updateComplete;\n  await new Promise((done) => setTimeout(done, 100));\n  log(`height at first render ${first || node.getBoundingClientRect().height}, later ${node.getBoundingClientRect().height}`);\n});",
  },
);
