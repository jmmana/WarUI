import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A06-F12',
  'Server-side and static rendering',
  'Static markup rendered on a server upgrades with the same range.',
  {
    attributes: [['label', 'Client']],
    setup: async ({ stage, log, el }) => {
      const { renderWarRangeSliderSsr } = await import('@warlockcode/warui');
      const markup = renderWarRangeSliderSsr({
        label: 'From the server',
        value: [25, 75],
      });
      log(markup);
      const server = el('div');
      server.innerHTML = markup;
      stage.append(server);
    },
    code: "const { renderWarRangeSliderSsr } = await import('@warlockcode/warui');\nconst markup = renderWarRangeSliderSsr({ label: 'From the server', value: [25, 75] });\nlog(markup);\nconst server = el('div');\nserver.innerHTML = markup;\nstage.append(server);",
  },
);
