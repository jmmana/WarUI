import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A06-F05',
  'Shadow DOM style encapsulation with Constructable Stylesheets (adoptedStyleSheets)',
  'Styles are encapsulated constructable stylesheets.',
  {
    setup: ({ d, stage, log, button, el }) => {
      stage.append(el('style', 'button{letter-spacing:.4em}'));
      button('Compare', () =>
        log(
          `page: ${getComputedStyle(stage.querySelector('button')!).letterSpacing}, split: ${getComputedStyle(d.shadowRoot!.querySelector('button')!).letterSpacing}, adopted sheets: ${d.shadowRoot!.adoptedStyleSheets.length}`,
        ),
      );
    },
    code: "stage.append(el('style', 'button{letter-spacing:.4em}'));\nbutton('Compare', () => log(`page: ${getComputedStyle(stage.querySelector('button')!).letterSpacing}, split: ${getComputedStyle(d.shadowRoot!.querySelector('button')!).letterSpacing}, adopted sheets: ${d.shadowRoot!.adoptedStyleSheets.length}`));",
  },
);
