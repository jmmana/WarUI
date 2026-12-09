import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F06',
  'Custom item surface tokens',
  'Tokens specifically for the background, border, shadow and hover/focus states of each masonry item, allowing cards to look consistent with the surrounding design system.',
  {
    setup: async (demo) => {
      const { s, button } = demo;
      await s.updateComplete;
      button('Tinted surface', () => {
        s.style.setProperty('--war-masonry-item-bg', 'rgb(224 242 254)');
        s.style.setProperty(
          '--war-masonry-item-shadow',
          '0 2px 6px rgb(0 0 0 / 0.2)',
        );
      });
      button('Reset', () => {
        s.style.removeProperty('--war-masonry-item-bg');
        s.style.removeProperty('--war-masonry-item-shadow');
      });
    },
    code: "await s.updateComplete;\nbutton('Tinted surface', () => { s.style.setProperty('--war-masonry-item-bg', 'rgb(224 242 254)'); s.style.setProperty('--war-masonry-item-shadow', '0 2px 6px rgb(0 0 0 / 0.2)'); });\nbutton('Reset', () => { s.style.removeProperty('--war-masonry-item-bg'); s.style.removeProperty('--war-masonry-item-shadow'); });",
  },
);
