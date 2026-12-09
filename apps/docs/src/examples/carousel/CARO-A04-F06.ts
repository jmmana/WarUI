import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A04-F06',
  'Aspect-ratio enforcement (aspectRatio) preventing Cumulative Layout Shift',
  'aspectRatio reserves the space of every slide before the picture arrives.',
  {
    attributes: [['aspect-ratio', '16 / 9']],
    setup: ({ s, log, button }) => {
      for (const ratio of ['16 / 9', '4 / 3', '1 / 1'])
        button(ratio, async () => {
          s.aspectRatio = ratio;
          await s.updateComplete;
          const box = s.slides[0]!.getBoundingClientRect();
          log(
            `${ratio}: ${Math.round(box.width)} x ${Math.round(box.height)}px`,
          );
        });
      button('Remove pictures', () => {
        for (const img of s.querySelectorAll('img')) img.removeAttribute('src');
        log(
          `height stays ${Math.round(s.slides[0]!.getBoundingClientRect().height)}px`,
        );
      });
    },
    code: "for (const ratio of ['16 / 9', '4 / 3', '1 / 1']) button(ratio, async () => { s.aspectRatio = ratio; await s.updateComplete; const box = s.slides[0]!.getBoundingClientRect(); log(`${ratio}: ${Math.round(box.width)} x ${Math.round(box.height)}px`); });\nbutton('Remove pictures', () => { for (const img of s.querySelectorAll('img')) img.removeAttribute('src'); log(`height stays ${Math.round(s.slides[0]!.getBoundingClientRect().height)}px`); });",
  },
);
