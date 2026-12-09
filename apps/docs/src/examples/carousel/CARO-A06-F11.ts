import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A06-F11',
  'Shadow DOM style encapsulation with Constructable Stylesheets (adoptedStyleSheets)',
  'Styles live in the shadow root as constructed stylesheets, so page CSS does not leak in.',
  {
    setup: ({ s, stage, log, button, el }) => {
      stage.append(el('style', '.leak .arrow, .leak .track { display: none }'));
      s.classList.add('leak');
      button('Inspect', () => {
        const root = s.shadowRoot!;
        log(
          `${root.adoptedStyleSheets.length} adopted stylesheets, ${root.querySelectorAll('style').length} style tags`,
        );
        log(
          `arrow display: ${getComputedStyle(root.querySelector('.arrow')!).display}`,
        );
      });
    },
    code: "stage.append(el('style', '.leak .arrow, .leak .track { display: none }'));\ns.classList.add('leak');\nbutton('Inspect', () => { const root = s.shadowRoot!; log(`${root.adoptedStyleSheets.length} adopted stylesheets, ${root.querySelectorAll('style').length} style tags`); log(`arrow display: ${getComputedStyle(root.querySelector('.arrow')!).display}`); });",
  },
);
