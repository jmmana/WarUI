import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A02-F10',
  'Overall reading progress',
  'A progress bar shows how far through the document you are.',
  {
    setup: ({ d, log }) => {
      d.progress = true;
      d.addEventListener('war-change', () =>
        log(`progress ${Math.round(d.getState().progress * 100)}%`),
      );
    },
    code: "d.progress = true;\nd.addEventListener('war-change', () => log(`progress ${Math.round(d.getState().progress * 100)}%`));",
  },
);
