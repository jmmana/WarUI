import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F16',
  title: 'Forced-colors (Windows High Contrast) support',
  description:
    'In forced-colors mode the current page uses the system highlight.',
  expected:
    'Enable a contrast theme in the OS or emulate forced-colors in dev tools.',
  attributes: [['total-items', '95']],
  setup({ doc, log }) {
    log(
      `forced-colors active: ${doc.defaultView?.matchMedia?.('(forced-colors: active)').matches ?? false}`,
    );
  },
});
