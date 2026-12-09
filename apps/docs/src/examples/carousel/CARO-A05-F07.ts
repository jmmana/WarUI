import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A05-F07',
  'Windows High Contrast (forced-colors: active) control & indicator adaptation',
  'In forced colours the arrows and dots use system colours with a visible border. forced-colors="active" previews it.',
  {
    setup: ({ s, log, button }) => {
      button('Preview forced colours', async () => {
        s.forcedColors = 'active';
        await s.updateComplete;
        const arrow = s.shadowRoot!.querySelector('.arrow')!;
        log(
          `arrow border: ${getComputedStyle(arrow).borderTopWidth} ${getComputedStyle(arrow).borderTopStyle}`,
        );
      });
      button('Normal', () => {
        s.forcedColors = 'auto';
      });
    },
    code: "button('Preview forced colours', async () => { s.forcedColors = 'active'; await s.updateComplete; const arrow = s.shadowRoot!.querySelector('.arrow')!; log(`arrow border: ${getComputedStyle(arrow).borderTopWidth} ${getComputedStyle(arrow).borderTopStyle}`); });\nbutton('Normal', () => { s.forcedColors = 'auto'; });",
  },
);
