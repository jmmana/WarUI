import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A03-F03',
  'Dynamic sliding window bullets (dynamicBullets) for 20+ slide carousels',
  'dynamicBullets shows only the bullets around the current one, shrinking the far ones.',
  {
    attributes: [['dynamic-bullets', true]],
    setup: ({ s, log, button, el }) => {
      s.replaceChildren(
        ...Array.from({ length: 30 }, (_, i) =>
          el('div', `Card ${i + 1}`, {
            style:
              'border:1px solid;display:grid;place-items:center;min-block-size:7rem;border-radius:.5rem',
          }),
        ),
      );
      s.dynamicBullets = true;
      const shown = () =>
        s.shadowRoot!.querySelectorAll('.pages button').length;
      button('Jump to 15', async () => {
        s.goTo(14);
        await s.updateComplete;
        log(`${shown()} bullets for ${s.getState().pages} pages`);
      });
      button('Toggle', async () => {
        s.dynamicBullets = !s.dynamicBullets;
        await s.updateComplete;
        log(`dynamicBullets ${s.dynamicBullets}: ${shown()} bullets`);
      });
    },
    code: "s.replaceChildren(...Array.from({ length: 30 }, (_, i) => el('div', `Card ${i + 1}`, { style: 'border:1px solid;display:grid;place-items:center;min-block-size:7rem;border-radius:.5rem' })));\ns.dynamicBullets = true;\nconst shown = () => s.shadowRoot!.querySelectorAll('.pages button').length;\nbutton('Jump to 15', async () => { s.goTo(14); await s.updateComplete; log(`${shown()} bullets for ${s.getState().pages} pages`); });\nbutton('Toggle', async () => { s.dynamicBullets = !s.dynamicBullets; await s.updateComplete; log(`dynamicBullets ${s.dynamicBullets}: ${shown()} bullets`); });",
  },
);
