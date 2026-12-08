import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A10-F09',
  'Data adapters',
  'An adapter converts a {from, to} object while the display stays.',
  {
    setup: async ({ s, log, button }) => {
      const { warRangeSliderObjectAdapter } =
        await import('@warlockcode/warui');
      s.adapter = warRangeSliderObjectAdapter as never;
      button('model = {from: 10, to: 45}', () => {
        s.model = { from: 10, to: 45 };
      });
      button('Read model', () => log(s.model));
    },
    code: "const { warRangeSliderObjectAdapter } = await import('@warlockcode/warui');\ns.adapter = warRangeSliderObjectAdapter as never;\nbutton('model = {from: 10, to: 45}', () => { s.model = { from: 10, to: 45 }; });\nbutton('Read model', () => log(s.model));",
  },
);
