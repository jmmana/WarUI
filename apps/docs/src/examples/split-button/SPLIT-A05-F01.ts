import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A05-F01',
  'Distinct accessible names & aria-expanded / aria-controls wiring',
  'Both buttons have their own name; the trigger reports expanded and controls.',
  {
    setup: async ({ d, log, button }) => {
      d.triggerLabel = 'More save options';
      button('Read attributes', async () => {
        await d.show();
        const trigger = d.shadowRoot!.querySelector(
          '[part~="trigger-button"]',
        )!;
        for (const name of [
          'aria-label',
          'aria-haspopup',
          'aria-expanded',
          'aria-controls',
        ])
          log(`${name}=${trigger.getAttribute(name)}`);
      });
    },
    code: "d.triggerLabel = 'More save options';\nbutton('Read attributes', async () => { await d.show(); const trigger = d.shadowRoot!.querySelector('[part~=\"trigger-button\"]')!; for (const name of ['aria-label', 'aria-haspopup', 'aria-expanded', 'aria-controls']) log(`${name}=${trigger.getAttribute(name)}`); });",
  },
);
