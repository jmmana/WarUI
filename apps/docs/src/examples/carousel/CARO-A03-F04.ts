import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A03-F04',
  'Synchronized thumbnail strip carousel (syncWith / WarCarouselThumbs)',
  'A second carousel with syncWith follows the first and drives it when a thumbnail is clicked. It is a war-carousel; there is no separate thumbs element.',
  {
    setup: ({ s, stage, log, button, make }) => {
      s.id = `main-${stage.className}`;
      const thumbs = make({ label: 'Thumbnails' });
      thumbs.slidesPerView = 4;
      thumbs.gap = 6;
      thumbs.pagination = 'none';
      thumbs.clickSlideToSelect = true;
      thumbs.containScroll = 'keepSnaps';
      thumbs.inactive = 'dim';
      thumbs.syncWith = s;
      button('Click thumbnail 4', () => {
        thumbs.slides[3]!.click();
        log(
          `main shows ${s.activeIndex + 1}, thumbs ${thumbs.activeIndex + 1}`,
        );
      });
      button('Next on main', () => {
        s.next();
        log(`thumbs follow: ${thumbs.activeIndex + 1}`);
      });
    },
    code: "s.id = `main-${stage.className}`;\nconst thumbs = make({ label: 'Thumbnails' });\nthumbs.slidesPerView = 4;\nthumbs.gap = 6;\nthumbs.pagination = 'none';\nthumbs.clickSlideToSelect = true;\nthumbs.containScroll = 'keepSnaps';\nthumbs.inactive = 'dim';\nthumbs.syncWith = s;\nbutton('Click thumbnail 4', () => { thumbs.slides[3]!.click(); log(`main shows ${s.activeIndex + 1}, thumbs ${thumbs.activeIndex + 1}`); });\nbutton('Next on main', () => { s.next(); log(`thumbs follow: ${thumbs.activeIndex + 1}`); });",
  },
);
