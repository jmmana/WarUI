import { warMegaMenuExample, sample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A01-F04',
  'Featured content and promo blocks',
  'Adds image cards, banners and calls to action beside the links, with templates and links, so panels can promote offers. Featured blocks can be placed on any side.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.open('products');
      button('Hide the featured block', () => {
        s.items = s.items.map((i) =>
          i.id === 'products' ? { ...i, featured: undefined } : i,
        );
      });
      button('Show it again', () => {
        s.items = sample();
      });
      button('Expired promo', () => {
        s.items = s.items.map((i) =>
          i.id === 'products'
            ? { ...i, featured: { ...i.featured!, until: '2020-01-01' } }
            : i,
        );
        log('featured.until is in the past: hidden');
      });
    },
    code: "s.open('products');\nbutton('Hide the featured block', () => { s.items = s.items.map((i) => i.id === 'products' ? { ...i, featured: undefined } : i); });\nbutton('Show it again', () => { s.items = sample(); });\nbutton('Expired promo', () => { s.items = s.items.map((i) => i.id === 'products' ? { ...i, featured: { ...i.featured!, until: '2020-01-01' } } : i); log('featured.until is in the past: hidden'); });",
  },
);
