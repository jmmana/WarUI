import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A10-F11',
  'Micro-frontend scoped custom element registration (defineWarCarousel)',
  'registerAs() defines the same element under another prefix. The method is registerAs, not defineWarCarousel.',
  {
    setup: ({ stage, log, button, el }) => {
      button('Register shop-carousel', async () => {
        const { WarCarousel } = await import('@warlockcode/warui');
        const tag = customElements.get('shop-carousel')
          ? 'shop-carousel'
          : WarCarousel.registerAs('shop');
        const other = el(tag);
        other.append(
          el('div', 'Scoped slide', { style: 'padding:2rem;border:1px solid' }),
        );
        stage.append(other);
        log(`defined <${tag}>`);
      });
    },
    code: "button('Register shop-carousel', async () => { const { WarCarousel } = await import('@warlockcode/warui'); const tag = customElements.get('shop-carousel') ? 'shop-carousel' : WarCarousel.registerAs('shop'); const other = el(tag); other.append(el('div', 'Scoped slide', { style: 'padding:2rem;border:1px solid' })); stage.append(other); log(`defined <${tag}>`); });",
  },
);
