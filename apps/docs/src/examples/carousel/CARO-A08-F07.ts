import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A08-F07',
  'Autoplay countdown ring & segmented story progress bar styling',
  'A ring or a segmented story bar shows the countdown, coloured by the accent token.',
  {
    attributes: [
      ['autoplay', true],
      ['loop', true],
      ['pagination', 'story'],
    ],
    setup: ({ s, log, button }) => {
      s.autoplay = true;
      button('Story segments', () => {
        s.pagination = 'story';
        s.autoplayIndicator = 'none';
        log('pagination story');
      });
      button('Ring', () => {
        s.pagination = 'bullets';
        s.autoplayIndicator = 'ring';
        log('autoplayIndicator ring');
      });
      button('Pink', () =>
        s.style.setProperty('--war-color-primary', 'deeppink'),
      );
    },
    code: "s.autoplay = true;\nbutton('Story segments', () => { s.pagination = 'story'; s.autoplayIndicator = 'none'; log('pagination story'); });\nbutton('Ring', () => { s.pagination = 'bullets'; s.autoplayIndicator = 'ring'; log('autoplayIndicator ring'); });\nbutton('Pink', () => s.style.setProperty('--war-color-primary', 'deeppink'));",
  },
);
