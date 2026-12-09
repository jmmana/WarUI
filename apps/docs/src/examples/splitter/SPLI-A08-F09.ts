import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A08-F09',
  'Typography and number styling',
  'Fonts inherit, numbers are tabular and font-scale resizes them.',
  {
    attributes: [['show-size', true]],
    setup: ({ s, log, button }) => {
      button('Serif', () => {
        s.style.setProperty('--war-font-family', 'Georgia, serif');
      });
      button('Bigger', async () => {
        s.fontScale = 1.4;
        await s.updateComplete;
        const kit = s.shadowRoot!.querySelector('.kit')!;
        log(
          `${getComputedStyle(kit).fontSize}, ${getComputedStyle(kit).fontVariantNumeric}`,
        );
      });
    },
    code: "button('Serif', () => { s.style.setProperty('--war-font-family', 'Georgia, serif'); });\nbutton('Bigger', async () => { s.fontScale = 1.4; await s.updateComplete; const kit = s.shadowRoot!.querySelector('.kit')!; log(`${getComputedStyle(kit).fontSize}, ${getComputedStyle(kit).fontVariantNumeric}`); });",
  },
);
