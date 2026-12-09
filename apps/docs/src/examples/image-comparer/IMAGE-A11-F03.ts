import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A11-F03',
  'Incremental updates and animation',
  'Moving the divider restyles the same image nodes.',
  {
    setup: async ({ s, log, button }) => {
      button('Move and compare', async () => {
        await s.updateComplete;
        const before = s.shadowRoot!.querySelector('[part=before]');
        s.setPosition(80);
        await s.updateComplete;
        log(
          `image node reused: ${before === s.shadowRoot!.querySelector('[part=before]')}`,
        );
      });
    },
    code: "button('Move and compare', async () => { await s.updateComplete; const before = s.shadowRoot!.querySelector('[part=before]'); s.setPosition(80); await s.updateComplete; log(`image node reused: ${before === s.shadowRoot!.querySelector('[part=before]')}`); });",
  },
);
