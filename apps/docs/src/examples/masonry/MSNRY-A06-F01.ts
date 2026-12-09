import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F01',
  'Design-token driven styling',
  'All visual aspects of the masonry (gaps, radii, colours, shadows, focus rings) are controlled by CSS custom properties that map to a design-token system.',
  {
    setup: async (demo) => {
      const { s, button } = demo;
      await s.updateComplete;
      button('Rounded and soft', () => {
        s.style.setProperty('--war-masonry-item-radius', '16px');
        s.style.setProperty(
          '--war-masonry-item-shadow',
          '0 4px 12px rgb(0 0 0 / 0.15)',
        );
      });
      button('Flat', () => {
        s.style.setProperty('--war-masonry-item-radius', '0');
        s.style.setProperty('--war-masonry-item-shadow', 'none');
      });
    },
    code: "await s.updateComplete;\nbutton('Rounded and soft', () => { s.style.setProperty('--war-masonry-item-radius', '16px'); s.style.setProperty('--war-masonry-item-shadow', '0 4px 12px rgb(0 0 0 / 0.15)'); });\nbutton('Flat', () => { s.style.setProperty('--war-masonry-item-radius', '0'); s.style.setProperty('--war-masonry-item-shadow', 'none'); });",
  },
);
