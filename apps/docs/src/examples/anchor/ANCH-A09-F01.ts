import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A09-F01',
  'Rendering cost and frame budget',
  'Render and measurement counts stay low while scrolling.',
  {
    setup: async ({ d, log, button }) => {
      button('Scroll through and report', async () => {
        const box = d.container as HTMLElement;
        const before = d.diagnostics();
        for (let i = 0; i <= 20; i += 1) {
          box.scrollTop = i * 40;
          await new Promise(requestAnimationFrame);
        }
        await new Promise((done) => setTimeout(done, 200));
        log(
          `renders +${d.diagnostics().renders - before.renders}, measurements +${d.diagnostics().measures - before.measures}`,
        );
      });
    },
    code: "button('Scroll through and report', async () => {\n  const box = d.container as HTMLElement;\n  const before = d.diagnostics();\n  for (let i = 0; i <= 20; i += 1) { box.scrollTop = i * 40; await new Promise(requestAnimationFrame); }\n  await new Promise((done) => setTimeout(done, 200));\n  log(`renders +${d.diagnostics().renders - before.renders}, measurements +${d.diagnostics().measures - before.measures}`);\n});",
  },
);
