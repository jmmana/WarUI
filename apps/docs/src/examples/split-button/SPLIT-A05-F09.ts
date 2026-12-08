import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A05-F09',
  'Touch target & spacing safety on menu items and trigger buttons',
  'Tokens enlarge the trigger and menu rows for touch.',
  {
    setup: ({ d, log, button }) => {
      d.style.setProperty('--war-split-height', '2.75rem');
      d.style.setProperty('--war-split-trigger-min-width', '2.75rem');
      d.style.setProperty('--war-split-menu-item-min-height', '2.75rem');
      button('Measure', () => {
        const box = d
          .shadowRoot!.querySelector('[part~="trigger-button"]')!
          .getBoundingClientRect();
        log(`trigger ${Math.round(box.width)}x${Math.round(box.height)}`);
      });
    },
    code: "d.style.setProperty('--war-split-height', '2.75rem');\nd.style.setProperty('--war-split-trigger-min-width', '2.75rem');\nd.style.setProperty('--war-split-menu-item-min-height', '2.75rem');\nbutton('Measure', () => { const box = d.shadowRoot!.querySelector('[part~=\"trigger-button\"]')!.getBoundingClientRect(); log(`trigger ${Math.round(box.width)}x${Math.round(box.height)}`); });",
  },
);
