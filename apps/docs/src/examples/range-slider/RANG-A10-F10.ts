import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A10-F10',
  'Portals and micro-frontends',
  'registerAs defines a second tag that works on its own.',
  {
    attributes: [
      ['label', 'war- copy'],
      ['value', '20,80'],
    ],
    setup: async ({ stage, log, el }) => {
      const { WarRangeSlider } = await import('@warlockcode/warui');
      const prefix = `acme${Math.random().toString(36).slice(2, 7)}`;
      const tag = WarRangeSlider.registerAs(prefix);
      stage.append(el(tag, '', { label: `${tag} copy`, value: '5,35' }));
      log(`registered ${tag}`);
    },
    code: "const { WarRangeSlider } = await import('@warlockcode/warui');\nconst prefix = `acme${Math.random().toString(36).slice(2, 7)}`;\nconst tag = WarRangeSlider.registerAs(prefix);\nstage.append(el(tag, '', { label: `${tag} copy`, value: '5,35' }));\nlog(`registered ${tag}`);",
  },
);
