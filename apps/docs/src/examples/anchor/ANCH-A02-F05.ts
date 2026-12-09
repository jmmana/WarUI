import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A02-F05',
  'Performance of observation',
  'Scroll measurements are throttled and instances share one listener.',
  {
    setup: async ({ d, log, button }) => {
      d.throttle = 200;
      button('Scroll many times', async () => {
        const box = d.container as HTMLElement;
        const before = d.diagnostics().measures;
        for (let i = 0; i < 40; i += 1) {
          box.scrollTop = i * 10;
          box.dispatchEvent(new Event('scroll'));
        }
        await new Promise((done) => setTimeout(done, 400));
        log(
          `40 scroll events, ${d.diagnostics().measures - before} measurements`,
        );
      });
    },
    code: "d.throttle = 200;\nbutton('Scroll many times', async () => {\n  const box = d.container as HTMLElement;\n  const before = d.diagnostics().measures;\n  for (let i = 0; i < 40; i += 1) { box.scrollTop = i * 10; box.dispatchEvent(new Event('scroll')); }\n  await new Promise((done) => setTimeout(done, 400));\n  log(`40 scroll events, ${d.diagnostics().measures - before} measurements`);\n});",
  },
);
