import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A11-F12',
  'Visual regression and diagnostics',
  'A gallery of reference states for screenshots, with timings.',
  {
    attributes: [
      ['label', 'Reference'],
      ['value', '20,80'],
    ],
    setup: async ({ s, log, button, make }) => {
      const { WarRangeSlider } = await import('@warlockcode/warui');
      for (const state of WarRangeSlider.referenceStates)
        make({ label: Object.keys(state).join(' + '), ...state });
      button('diagnostics()', () => log(s.diagnostics()));
    },
    code: "const { WarRangeSlider } = await import('@warlockcode/warui');\nfor (const state of WarRangeSlider.referenceStates) make({ label: Object.keys(state).join(' + '), ...state });\nbutton('diagnostics()', () => log(s.diagnostics()));",
  },
);
