import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A11-F02',
  'Large data sets',
  'Thousands of items render only a window of thumbnails, and say so.',
  {
    attributes: [
      ['mode', 'dock'],
      ['thumbnails', true],
    ],
    setup: async ({ s, log, button, picture }) => {
      s.items = Array.from({ length: 5000 }, (_, i) => ({
        src: picture(`#${i + 1}`, i % 360, 200),
        title: `Photo ${i + 1}`,
      }));
      button('Jump to 2500', async () => {
        s.open(0);
        s.goTo(2499);
        await s.updateComplete;
        log(s.diagnostics());
      });
    },
    code: "s.items = Array.from({ length: 5000 }, (_, i) => ({ src: picture(`#${i + 1}`, i % 360, 200), title: `Photo ${i + 1}` }));\nbutton('Jump to 2500', async () => { s.open(0); s.goTo(2499); await s.updateComplete; log(s.diagnostics()); });",
  },
);
