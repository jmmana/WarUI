import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A10-F08',
  'Typed API and events',
  'war-change carries a typed WarRangeSliderChangeDetail.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-change', (event) => {
        const { value, raw, index, source, programmatic } = (
          event as CustomEvent<
            import('@warlockcode/warui').WarRangeSliderChangeDetail
          >
        ).detail;
        log(
          `value ${JSON.stringify(value)} raw ${raw.join()} index ${index} source ${source} programmatic ${programmatic}`,
        );
      });
      button('Change', () => s.setRange(30, 60));
    },
    code: "s.addEventListener('war-change', (event) => {\n  const { value, raw, index, source, programmatic } = (event as CustomEvent<import('@warlockcode/warui').WarRangeSliderChangeDetail>).detail;\n  log(`value ${JSON.stringify(value)} raw ${raw.join()} index ${index} source ${source} programmatic ${programmatic}`);\n});\nbutton('Change', () => s.setRange(30, 60));",
  },
);
