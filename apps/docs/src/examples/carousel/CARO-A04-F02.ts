import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A04-F02',
  'Interactive pinch-to-zoom & double-tap zoom inside image slides (zoomable)',
  'Double click or pinch zooms the picture where you point, and again to restore.',
  {
    attributes: [['zoomable', true]],
    setup: ({ s, log, button }) => {
      s.zoomable = true;
      button('Double click slide 1', async () => {
        await s.updateComplete;
        const slide = s.slides[0]!;
        const box = slide.getBoundingClientRect();
        slide.dispatchEvent(
          new MouseEvent('dblclick', {
            bubbles: true,
            composed: true,
            clientX: box.left + box.width * 0.7,
            clientY: box.top + box.height * 0.3,
          }),
        );
        log(`zoom ${slide.style.getPropertyValue('--war-zoom')}`);
      });
    },
    code: "s.zoomable = true;\nbutton('Double click slide 1', async () => { await s.updateComplete; const slide = s.slides[0]!; const box = slide.getBoundingClientRect(); slide.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, composed: true, clientX: box.left + box.width * 0.7, clientY: box.top + box.height * 0.3 })); log(`zoom ${slide.style.getPropertyValue('--war-zoom')}`); });",
  },
);
