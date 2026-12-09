import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A02-F02',
  'Responsive image sets',
  'srcset lets the browser pick the right file.',
  {
    setup: async ({ s, log, button }) => {
      s.beforeSrcset = `${s.beforeSrc} 800w, ${s.afterSrc} 1600w`;
      button('Candidates', async () => {
        await s.updateComplete;
        log(
          `${s.shadowRoot!.querySelector<HTMLImageElement>('[part=before]')!.srcset.split(' 800w').length > 1 ? 'srcset set' : 'none'}`,
        );
      });
    },
    code: 's.beforeSrcset = `${s.beforeSrc} 800w, ${s.afterSrc} 1600w`;\nbutton(\'Candidates\', async () => { await s.updateComplete; log(`${s.shadowRoot!.querySelector<HTMLImageElement>("[part=before]")!.srcset.split(" 800w").length > 1 ? "srcset set" : "none"}`); });',
  },
);
