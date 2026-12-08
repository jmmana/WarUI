import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A11-F05',
  'Many instances on one page',
  'Many sliders share one resize observer and defer parts until visible.',
  {
    attributes: [
      ['label', 'First'],
      ['value', '20,80'],
      ['lazy-parts', true],
      ['ticks', '25'],
    ],
    setup: async ({ log, button, make }) => {
      const { WarRangeSlider } = await import('@warlockcode/warui');
      button('Add 50', () => {
        const start = performance.now();
        for (let i = 0; i < 50; i++)
          make({ label: `Slider ${i}`, value: '10,60', 'lazy-parts': '' });
        log(`created in ${(performance.now() - start).toFixed(1)} ms`);
        log(WarRangeSlider.getSharedObserverStats());
      });
    },
    code: "const { WarRangeSlider } = await import('@warlockcode/warui');\nbutton('Add 50', () => { const start = performance.now(); for (let i = 0; i < 50; i++) make({ label: `Slider ${i}`, value: '10,60', 'lazy-parts': '' }); log(`created in ${(performance.now() - start).toFixed(1)} ms`); log(WarRangeSlider.getSharedObserverStats()); });",
  },
);
