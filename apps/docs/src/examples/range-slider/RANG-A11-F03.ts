import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A11-F03',
  'Incremental updates and animation',
  'Updates patch only what changed: the thumb nodes are the same before and after.',
  {
    setup: async ({ s, log, button }) => {
      button('Update and compare nodes', async () => {
        const before = s.shadowRoot!.querySelector('.thumb');
        s.setRange(33, 77);
        await s.updateComplete;
        log(
          `same thumb node: ${before === s.shadowRoot!.querySelector('.thumb')}`,
        );
      });
      button('Pause streaming', () => {
        s.paused = !s.paused;
        log(`paused: ${s.paused}`);
      });
    },
    code: "button('Update and compare nodes', async () => { const before = s.shadowRoot!.querySelector('.thumb'); s.setRange(33, 77); await s.updateComplete; log(`same thumb node: ${before === s.shadowRoot!.querySelector('.thumb')}`); });\nbutton('Pause streaming', () => { s.paused = !s.paused; log(`paused: ${s.paused}`); });",
  },
);
