import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F20',
  title: 'Vertical writing-mode tolerance',
  description:
    'Logical styles let buttons work inside vertical writing modes; text-orientation is configurable.',
  expectedBehavior:
    'Labels flow vertically and the badge sits at the block end.',
  markup: `<div style="writing-mode: vertical-rl; display: flex; gap: var(--war-space-sm)"><war-button text-orientation="upright">日本語</war-button><war-button badge="3">受信箱</war-button></div>`,
  setup(stage, log) {
    log('Container uses writing-mode: vertical-rl.');
  },
});
