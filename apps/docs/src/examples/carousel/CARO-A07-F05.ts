import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A07-F05',
  'Smart aria-live slide announcements (active during manual nav, off during autoplay)',
  'Manual moves are announced politely; autoplay moves are not.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-announce', (event) =>
        log(
          `announced: ${(event as CustomEvent<{ message: string }>).detail.message}`,
        ),
      );
      button('Next by hand', () => {
        s.next();
      });
      button('Start autoplay', () => {
        s.autoplayDelay = 1200;
        s.autoplay = true;
        s.loop = true;
        log('moves now run silently');
      });
      button('Stop', () => {
        s.pause();
      });
      button('Announcements off', () => {
        s.announceSlides = false;
        log('announceSlides false');
      });
    },
    code: "s.addEventListener('war-announce', (event) => log(`announced: ${(event as CustomEvent<{ message: string }>).detail.message}`));\nbutton('Next by hand', () => { s.next(); });\nbutton('Start autoplay', () => { s.autoplayDelay = 1200; s.autoplay = true; s.loop = true; log('moves now run silently'); });\nbutton('Stop', () => { s.pause(); });\nbutton('Announcements off', () => { s.announceSlides = false; log('announceSlides false'); });",
  },
);
