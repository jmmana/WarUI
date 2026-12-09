import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A02-F07',
  'Lazy loading',
  'lazy defers loading until the images are near the screen.',
  {
    attributes: [['lazy', true]],
    setup: async ({ s, log, button }) => {
      button('Attribute', async () => {
        await s.updateComplete;
        log(s.shadowRoot!.querySelector('img')!.getAttribute('loading'));
      });
    },
    code: 'button(\'Attribute\', async () => { await s.updateComplete; log(s.shadowRoot!.querySelector("img")!.getAttribute("loading")); });',
  },
);
