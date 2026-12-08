import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A01-F06',
  'Programmatic and external anchors',
  'The popover opens next to whichever target button you ask for.',
  {
    attributes: [['trigger', 'manual']],
    setup: ({ pop, anchor, log, button }) => {
      const first = button('Target one', () => {});
      const second = button('Target two', () => {});
      for (const [target, label] of [
        [first, 'Target one'],
        [second, 'Target two'],
      ] as const)
        target.addEventListener('click', async () => {
          await pop.hide();
          pop.anchor = target;
          log(`shown at ${label}: ${await pop.show()}`);
        });
      anchor.hidden = true;
    },
    code: "const first = button('Target one', () => {});\nconst second = button('Target two', () => {});\nfor (const [target, label] of [[first, 'Target one'], [second, 'Target two']] as const)\n  target.addEventListener('click', async () => {\n    await pop.hide();\n    pop.anchor = target;\n    log(`shown at ${label}: ${await pop.show()}`);\n  });\nanchor.hidden = true;",
  },
);
