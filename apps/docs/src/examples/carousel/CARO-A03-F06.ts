import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A03-F06',
  'Custom arrow & pagination icon slots (prev-icon, next-icon, play-icon, pause-icon)',
  'Slotted content replaces the arrow, play and pause icons.',
  {
    attributes: [
      ['autoplay', true],
      ['loop', true],
    ],
    setup: ({ s, log, button, el }) => {
      s.append(
        el('span', '⟵', { slot: 'prev-icon' }),
        el('span', '⟶', { slot: 'next-icon' }),
        el('span', 'Go', { slot: 'play-icon' }),
        el('span', 'Stop', { slot: 'pause-icon' }),
      );
      s.autoplay = true;
      button('Pause or play', () => {
        if (s.playing) s.pause();
        else s.play();
        log(`playing ${s.playing}`);
      });
    },
    code: "s.append(el('span', '⟵', { slot: 'prev-icon' }), el('span', '⟶', { slot: 'next-icon' }), el('span', 'Go', { slot: 'play-icon' }), el('span', 'Stop', { slot: 'pause-icon' }));\ns.autoplay = true;\nbutton('Pause or play', () => { if (s.playing) s.pause(); else s.play(); log(`playing ${s.playing}`); });",
  },
);
