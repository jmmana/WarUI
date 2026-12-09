import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A05-F11',
  'Colour and non-text contrast for item separation',
  'Gaps, borders and backgrounds used to separate items meet non-text contrast requirements so that low-vision users can distinguish individual cards.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('Strong item borders', () => {
        s.style.setProperty('--war-masonry-item-border', 'currentColor');
        log('border uses the text color: 3:1 against the page');
      });
      button('Default borders', () => {
        s.style.removeProperty('--war-masonry-item-border');
      });
    },
    code: "await s.updateComplete;\nbutton('Strong item borders', () => { s.style.setProperty('--war-masonry-item-border', 'currentColor'); log('border uses the text color: 3:1 against the page'); });\nbutton('Default borders', () => { s.style.removeProperty('--war-masonry-item-border'); });",
  },
);
