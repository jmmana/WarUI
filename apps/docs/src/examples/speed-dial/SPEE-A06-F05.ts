import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A06-F05',
  'Shadow DOM style encapsulation & zero host CSS bleed',
  "Page styles do not leak in, and the dial's styles do not leak out.",
  {
    setup: ({ d, stage, log, button, el }) => {
      stage.append(el('style', 'button{letter-spacing:.4em}'));
      d.openDial();
      button('Compare', () =>
        log(
          `page button: ${getComputedStyle(stage.querySelector('button')!).letterSpacing}, dial: ${getComputedStyle(d.shadowRoot!.querySelector('[part~="base"]')!).letterSpacing}, sheets: ${d.shadowRoot!.adoptedStyleSheets.length}`,
        ),
      );
    },
    code: "stage.append(el('style', 'button{letter-spacing:.4em}'));\nd.openDial();\nbutton('Compare', () => log(`page button: ${getComputedStyle(stage.querySelector('button')!).letterSpacing}, dial: ${getComputedStyle(d.shadowRoot!.querySelector('[part~=\"base\"]')!).letterSpacing}, sheets: ${d.shadowRoot!.adoptedStyleSheets.length}`));",
  },
);
