import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A08-F06',
  'Built-in slide aspect-ratio presets (aspectRatio="16/9" | "4/3" | "1/1" | "21/9" | "auto")',
  'aspect-ratio presets reserve the same shape for every slide.',
  {
    setup: ({ s, log, button }) => {
      for (const ratio of ['16 / 9', '4 / 3', '1 / 1', '21 / 9', 'auto'])
        button(ratio, async () => {
          s.aspectRatio = ratio;
          await s.updateComplete;
          const box = s.slides[0]!.getBoundingClientRect();
          log(`${ratio}: ${Math.round(box.width)} x ${Math.round(box.height)}`);
        });
    },
    code: "for (const ratio of ['16 / 9', '4 / 3', '1 / 1', '21 / 9', 'auto']) button(ratio, async () => { s.aspectRatio = ratio; await s.updateComplete; const box = s.slides[0]!.getBoundingClientRect(); log(`${ratio}: ${Math.round(box.width)} x ${Math.round(box.height)}`); });",
  },
);
