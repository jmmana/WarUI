import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A09-F07',
  'RTL thumbnail strip synchronization & directional auto-centering',
  'Synced carousels stay in step in right-to-left too.',
  {
    setup: ({ s, log, button, make }) => {
      s.dir = 'rtl';
      const thumbs = make({ label: 'Thumbnails', dir: 'rtl' });
      thumbs.slidesPerView = 3;
      thumbs.centerMode = true;
      thumbs.pagination = 'none';
      thumbs.syncWith = s;
      button('Show 4', async () => {
        s.goTo(3);
        await new Promise((done) => setTimeout(done, 700));
        const view = thumbs.getBoundingClientRect();
        const thumb = thumbs.slides[3]!.getBoundingClientRect();
        log(
          `thumbs on ${thumbs.activeIndex + 1}, ${Math.round(Math.abs(thumb.left + thumb.width / 2 - view.left - view.width / 2))}px from centre`,
        );
      });
    },
    code: "s.dir = 'rtl';\nconst thumbs = make({ label: 'Thumbnails', dir: 'rtl' });\nthumbs.slidesPerView = 3;\nthumbs.centerMode = true;\nthumbs.pagination = 'none';\nthumbs.syncWith = s;\nbutton('Show 4', async () => { s.goTo(3); await new Promise((done) => setTimeout(done, 700)); const view = thumbs.getBoundingClientRect(); const thumb = thumbs.slides[3]!.getBoundingClientRect(); log(`thumbs on ${thumbs.activeIndex + 1}, ${Math.round(Math.abs(thumb.left + thumb.width / 2 - view.left - view.width / 2))}px from centre`); });",
  },
);
