import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A07-F09',
  'prefers-reduced-motion autoplay & smooth-scroll suppression',
  'With reduced motion, slides change instantly, effects stop and autoplay waits to be asked.',
  {
    setup: ({ s, log, button }) => {
      s.motion = 'reduce';
      s.kenBurns = true;
      button('Next', () => {
        const track = s.shadowRoot!.querySelector<HTMLElement>('.track')!;
        s.next();
        log(
          `already at ${Math.round(track.scrollLeft)}px, animation ${getComputedStyle(s.slides[s.activeIndex]!.querySelector('img')!).animationName}`,
        );
      });
      button('Full motion', () => {
        s.motion = 'full';
        log('motion full');
      });
    },
    code: "s.motion = 'reduce';\ns.kenBurns = true;\nbutton('Next', () => { const track = s.shadowRoot!.querySelector<HTMLElement>('.track')!; s.next(); log(`already at ${Math.round(track.scrollLeft)}px, animation ${getComputedStyle(s.slides[s.activeIndex]!.querySelector('img')!).animationName}`); });\nbutton('Full motion', () => { s.motion = 'full'; log('motion full'); });",
  },
);
