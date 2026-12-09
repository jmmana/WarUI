import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F14',
  title: 'Direction-aware truncation',
  description:
    'overflow="ellipsis" truncates at the logical end with a tooltip.',
  expectedBehavior: 'The full label appears only when truncated.',
  markup: `<div style="inline-size:10rem"><war-button block overflow="ellipsis" truncate-tooltip>Export every record to a spreadsheet</war-button></div>`,
  setup(stage, log) {
    stage.addEventListener('war-button-overflow-change', (event) =>
      log(event.type),
    );
  },
});
