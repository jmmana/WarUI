import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A09-F04',
  'Bidirectional text isolation (<bdi>) for slide captions, product titles & prices',
  'Captions from items are wrapped in bdi so mixed directions do not reorder.',
  {
    setup: ({ s, log, button }) => {
      s.replaceChildren();
      s.items = [
        { id: 'a', caption: 'مصباح 25 USD (new)' },
        { id: 'b', caption: 'Lamp مصباح 30%' },
      ];
      s.dir = 'rtl';
      button('Count isolates', async () => {
        await s.updateComplete;
        log(
          `${s.shadowRoot!.querySelectorAll('.slide bdi').length} bdi elements`,
        );
      });
      button('Isolation off', async () => {
        s.bidi = 'off';
        await s.updateComplete;
        log(
          `${s.shadowRoot!.querySelectorAll('.slide bdi').length} bdi elements`,
        );
      });
    },
    code: "s.replaceChildren();\ns.items = [{ id: 'a', caption: 'مصباح 25 USD (new)' }, { id: 'b', caption: 'Lamp مصباح 30%' }];\ns.dir = 'rtl';\nbutton('Count isolates', async () => { await s.updateComplete; log(`${s.shadowRoot!.querySelectorAll('.slide bdi').length} bdi elements`); });\nbutton('Isolation off', async () => { s.bidi = 'off'; await s.updateComplete; log(`${s.shadowRoot!.querySelectorAll('.slide bdi').length} bdi elements`); });",
  },
);
