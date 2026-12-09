import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A11-F04',
  'Memory and cleanup',
  'Removing the element releases timers and observers.',
  {
    attributes: [
      ['label', 'Cleanup'],
      ['value', '20,80'],
      ['debounce', '5000'],
    ],
    setup: async ({ s, log, button }) => {
      const { WarRangeSlider } = await import('@warlockcode/warui');
      button('Start a pending timer', () => {
        s.setRange(10, 90);
        log(s.diagnostics());
      });
      button('destroy()', () => {
        s.destroy();
        log({ ...s.diagnostics(), ...WarRangeSlider.getSharedObserverStats() });
      });
    },
    code: "const { WarRangeSlider } = await import('@warlockcode/warui');\nbutton('Start a pending timer', () => { s.setRange(10, 90); log(s.diagnostics()); });\nbutton('destroy()', () => { s.destroy(); log({ ...s.diagnostics(), ...WarRangeSlider.getSharedObserverStats() }); });",
  },
);
