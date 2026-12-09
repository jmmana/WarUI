import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A11-F01',
  'Hardware-accelerated native CSS Scroll Snap & scrollend synchronization',
  'The track is a native scroller with scroll snap; the active slide follows where it comes to rest.',
  {
    setup: ({ s, log, button }) => {
      button('Read the track', () => {
        const style = getComputedStyle(s.shadowRoot!.querySelector('.track')!);
        log(
          `overflow-x ${style.overflowX}, scroll-snap-type ${style.scrollSnapType}`,
        );
      });
      button('Scroll natively', async () => {
        const track = s.shadowRoot!.querySelector<HTMLElement>('.track')!;
        track.scrollBy({
          left: track.clientWidth * 2 + 32,
          behavior: 'smooth',
        });
        await new Promise((done) => setTimeout(done, 900));
        log(`activeIndex followed: ${s.activeIndex}`);
      });
    },
    code: "button('Read the track', () => { const style = getComputedStyle(s.shadowRoot!.querySelector('.track')!); log(`overflow-x ${style.overflowX}, scroll-snap-type ${style.scrollSnapType}`); });\nbutton('Scroll natively', async () => { const track = s.shadowRoot!.querySelector<HTMLElement>('.track')!; track.scrollBy({ left: track.clientWidth * 2 + 32, behavior: 'smooth' }); await new Promise((done) => setTimeout(done, 900)); log(`activeIndex followed: ${s.activeIndex}`); });",
  },
);
