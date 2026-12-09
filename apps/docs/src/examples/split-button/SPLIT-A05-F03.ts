import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A05-F03',
  'Focus management & focus restoration on menu close or item selection',
  'Focus returns to the trigger on close; helpers focus either button.',
  {
    setup: ({ d, log, button }) => {
      button('focusPrimary()', () => d.focusPrimary());
      button('focusTrigger()', () => d.focusTrigger());
      button('Toggle returnFocus', () => {
        d.returnFocus = !d.returnFocus;
        log(`returnFocus: ${d.returnFocus}`);
      });
    },
    code: "button('focusPrimary()', () => d.focusPrimary());\nbutton('focusTrigger()', () => d.focusTrigger());\nbutton('Toggle returnFocus', () => { d.returnFocus = !d.returnFocus; log(`returnFocus: ${d.returnFocus}`); });",
  },
);
