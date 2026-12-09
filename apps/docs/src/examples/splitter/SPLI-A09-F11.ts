import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A09-F11',
  'Pseudo-locale and layout testing',
  'pseudo-locale stretches built-in texts to expose layout problems.',
  {
    setup: ({ s, log, button }) => {
      button('Pseudo', async () => {
        s.pseudoLocale = true;
        await s.updateComplete;
        log(
          s
            .shadowRoot!.querySelector('[role=separator]')!
            .getAttribute('aria-label'),
        );
      });
      button('Normal', () => {
        s.pseudoLocale = false;
      });
    },
    code: "button('Pseudo', async () => { s.pseudoLocale = true; await s.updateComplete; log(s.shadowRoot!.querySelector('[role=separator]')!.getAttribute('aria-label')); });\nbutton('Normal', () => { s.pseudoLocale = false; });",
  },
);
