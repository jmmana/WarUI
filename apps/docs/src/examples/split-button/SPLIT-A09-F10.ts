import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  "SPLIT-A09-F10",
  "Idempotent repeated open() / close() / toggle() calls under rapid input",
  "Repeated open, close and toggle calls stay consistent.",
  {
    setup: async ({ d, log, button }) => {
      button('Hammer it', async () => {
        await Promise.all([d.show(), d.show(), d.hide(), d.show()]);
        log(`after show,show,hide,show: ${d.open}`);
        for (let i = 0; i < 20; i += 1) await d.toggle();
        log(`after 20 toggles: ${d.open}`);
      });
    },
    code: "button('Hammer it', async () => {\n  await Promise.all([d.show(), d.show(), d.hide(), d.show()]);\n  log(`after show,show,hide,show: ${d.open}`);\n  for (let i = 0; i < 20; i += 1) await d.toggle();\n  log(`after 20 toggles: ${d.open}`);\n});",
  },
);
