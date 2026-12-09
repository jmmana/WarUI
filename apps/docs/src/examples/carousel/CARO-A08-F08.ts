import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A08-F08',
  'Custom arrow & control icon slots (prev-icon, next-icon, play-icon, pause-icon)',
  'Slots replace any control icon.',
  {
    attributes: [
      ['autoplay', true],
      ['loop', true],
    ],
    setup: ({ s, log, button, el }) => {
      button('Emoji-free text icons', () => {
        s.append(
          el('b', 'Back', { slot: 'prev-icon' }),
          el('b', 'On', { slot: 'next-icon' }),
          el('b', '||', { slot: 'pause-icon' }),
          el('b', '>', { slot: 'play-icon' }),
        );
        log('four slots filled');
      });
    },
    code: "button('Emoji-free text icons', () => { s.append(el('b', 'Back', { slot: 'prev-icon' }), el('b', 'On', { slot: 'next-icon' }), el('b', '||', { slot: 'pause-icon' }), el('b', '>', { slot: 'play-icon' })); log('four slots filled'); });",
  },
);
