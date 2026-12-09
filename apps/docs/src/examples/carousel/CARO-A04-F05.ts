import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A04-F05',
  'Slide caption overlay & metadata drawer (caption, slot="caption")',
  'Captions can lie over the picture, sit below it, or show in a drawer under the carousel that your own slot can replace.',
  {
    attributes: [['captions', 'overlay']],
    setup: ({ s, log, button, el }) => {
      for (const mode of ['overlay', 'below', 'drawer', 'none'] as const)
        button(mode, async () => {
          s.captions = mode;
          await s.updateComplete;
          log(
            `captions ${mode}: ${s.shadowRoot!.querySelector('.caption')?.textContent?.trim() || 'in the slide'}`,
          );
        });
      button('Next', () => {
        s.next();
        log(s.slides[s.activeIndex]!.dataset.caption);
      });
      button('Own drawer', () => {
        s.captions = 'drawer';
        s.append(el('em', 'Photo by the WarUI team', { slot: 'caption' }));
        log('slot="caption" replaced the text');
      });
    },
    code: "for (const mode of ['overlay', 'below', 'drawer', 'none'] as const) button(mode, async () => { s.captions = mode; await s.updateComplete; log(`captions ${mode}: ${s.shadowRoot!.querySelector('.caption')?.textContent?.trim() || 'in the slide'}`); });\nbutton('Next', () => { s.next(); log(s.slides[s.activeIndex]!.dataset.caption); });\nbutton('Own drawer', () => { s.captions = 'drawer'; s.append(el('em', 'Photo by the WarUI team', { slot: 'caption' })); log('slot=\"caption\" replaced the text'); });",
  },
);
