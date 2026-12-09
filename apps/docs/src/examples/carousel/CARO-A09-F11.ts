import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A09-F11',
  'Vertical carousel (orientation="vertical") RTL/LTR control alignment',
  'A vertical carousel keeps its arrows at the top and bottom in both directions.',
  {
    attributes: [['orientation', 'vertical']],
    setup: ({ s, log, button }) => {
      const where = () => {
        const [a, b] = [...s.shadowRoot!.querySelectorAll('.arrow')].map((n) =>
          n.getBoundingClientRect(),
        );
        log(
          `previous at y ${Math.round(a!.top)}, next at y ${Math.round(b!.top)}, same x: ${Math.abs(a!.left - b!.left) < 2}`,
        );
      };
      button('LTR', async () => {
        s.dir = 'ltr';
        s.requestUpdate();
        await s.updateComplete;
        where();
      });
      button('RTL', async () => {
        s.dir = 'rtl';
        s.requestUpdate();
        await s.updateComplete;
        where();
      });
    },
    code: "const where = () => { const [a, b] = [...s.shadowRoot!.querySelectorAll('.arrow')].map((n) => n.getBoundingClientRect()); log(`previous at y ${Math.round(a!.top)}, next at y ${Math.round(b!.top)}, same x: ${Math.abs(a!.left - b!.left) < 2}`); };\nbutton('LTR', async () => { s.dir = 'ltr'; s.requestUpdate(); await s.updateComplete; where(); });\nbutton('RTL', async () => { s.dir = 'rtl'; s.requestUpdate(); await s.updateComplete; where(); });",
  },
);
